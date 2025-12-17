using ProjectWeb.Data;
using ProjectWeb.Models;
using Microsoft.EntityFrameworkCore;

namespace ProjectWeb.Services
{
    public class OrderDto
    {
        public int OrderId { get; set; }
        public string CustomerName { get; set; } = "";
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "";
        public string Time { get; set; } = "";
        public List<string> Items { get; set; } = new();
        public int TotalItems { get; set; }
    }
    public class OrderService
    {
        private readonly StoreManagementContext _context;
        public OrderService(StoreManagementContext context)
        {
            _context = context;
        }

        public async Task<int> CreateOrderAsync(OrderRequest req)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                decimal subtotal = req.Items.Sum(x => x.Price * x.Quantity);

                Promotion? promo = null;
                decimal discount = 0;

                // ⚡ Nếu có mã giảm giá → kiểm tra & tính discount
                if (!string.IsNullOrEmpty(req.PromoCode))
                {
                    promo = await _context.Promotions
                        .FirstOrDefaultAsync(x => x.PromoCode == req.PromoCode);

                    if (promo != null)
                    {
                        if (promo.DiscountType == "percent")
                        {
                            discount = subtotal * (promo.DiscountValue / 100);
                        }
                        else
                        {
                            discount = promo.DiscountValue;
                        }

                        // Giới hạn discount không âm
                        if (discount > subtotal)
                            discount = subtotal;
                    }
                }

                decimal finalTotal = subtotal - discount;

                // 🟦 Tạo Order
                var order = new Order
                {
                    CustomerId = req.CustomerId,
                    UserId = 1,
                    OrderDate = DateTime.Now,
                    Status = "paid",
                    TotalAmount = finalTotal,
                    DiscountAmount = discount,
                    PromoId = promo?.PromoId
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // 🟩 Thêm item
                foreach (var item in req.Items)
                {
                    _context.OrderItems.Add(new OrderItem
                    {
                        OrderId = order.OrderId,
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        Price = item.Price
                    });
                }

                await _context.SaveChangesAsync();

                // 🟧 Thêm record thanh toán
                var payment = new Payment
                {
                    OrderId = order.OrderId,
                    Amount = finalTotal,
                    PaymentMethod = req.PaymentMethod,
                    PaymentDate = DateTime.Now
                };

                _context.Payments.Add(payment);
                await _context.SaveChangesAsync();

                // 🔥 Trừ lượt sử dụng mã giảm giá
                if (promo != null)
                {
                    promo.UsedCount = (promo.UsedCount ?? 0) + 1;
                    _context.Promotions.Update(promo);
                    await _context.SaveChangesAsync();
                }

                await transaction.CommitAsync();
                return order.OrderId;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<List<PaymentReportDto>> GetTodayPaymentSummary()
        {
            var today = DateTime.Today;

            return await _context.Payments
                .Where(p => p.PaymentDate >= today)
                .GroupBy(p => p.PaymentMethod)
                .Select(g => new PaymentReportDto
                {
                    Method = g.Key,
                    Count = g.Count(),
                    Total = g.Sum(x => x.Amount)
                })
                .ToListAsync();
        }
        public async Task<List<OrderDto>> GetTodayOrdersAsync()
        {
            var today = DateTime.Today;

            return await _context.Orders
                .Where(o => o.OrderDate >= today && o.OrderDate < today.AddDays(1))
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderDto
                {
                    OrderId = o.OrderId,
                    CustomerName = _context.Customers
                        .Where(c => c.CustomerId == o.CustomerId)
                        .Select(c => c.Name).FirstOrDefault(),
                    TotalAmount = o.TotalAmount ?? 0,
                    Status = o.Status ?? "Pending",
                    Time = o.OrderDate.HasValue ? o.OrderDate.Value.ToString("HH:mm") : "",
                    TotalItems = _context.OrderItems.Where(i => i.OrderId == o.OrderId).Sum(i => (int?)i.Quantity) ?? 0,
                    Items = _context.OrderItems
                            .Where(i => i.OrderId == o.OrderId)
                            .Join(_context.Products,
                                oi => oi.ProductId,
                                p => p.ProductId,
                                (oi, p) => p.ProductName)
                            .ToList()
                })
                .ToListAsync();
        }
        public async Task<List<Order>> GetOrdersAsync(DateTime? start, DateTime? end)
        {
            var query = _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.Payments)
                .OrderByDescending(o => o.OrderDate)
                .AsQueryable();

            if (start.HasValue && end.HasValue)
            {
                query = query.Where(o => o.OrderDate >= start && o.OrderDate <= end);
            }

            return await query.ToListAsync();
        }


        public async Task<Order?> GetOrderDetailAsync(int id)
        {
            return await _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderId == id);
        }
        public async Task<StatisticsDto> GetStatisticsAsync(DateTime? start, DateTime? end)
        {
            var queryOrders = _context.Orders.AsQueryable();

            // Nếu không chọn ngày, lấy toàn bộ
            if (start.HasValue && end.HasValue)
            {
                queryOrders = queryOrders.Where(o => o.OrderDate >= start && o.OrderDate <= end);
            }

            var currentOrders = queryOrders;

            // 👉 Tính thời gian kỳ trước
            TimeSpan range = (end - start)!.Value;
            var prevStart = start.Value.AddDays(-range.TotalDays);
            var prevEnd = end.Value.AddDays(-range.TotalDays);

            var previousOrders = _context.Orders
                .Where(o => o.OrderDate >= prevStart && o.OrderDate <= prevEnd);

            // ✅ KPI hiện tại
            var totalSales = await currentOrders.SumAsync(o => (decimal?)o.TotalAmount) ?? 0;
            var totalItems = await _context.OrderItems
                .Where(oi => currentOrders.Any(o => o.OrderId == oi.OrderId))
                .SumAsync(oi => (int?)oi.Quantity) ?? 0;
            var totalCustomers = await currentOrders.Select(o => o.CustomerId).Distinct().CountAsync();

            decimal netProfit = totalSales * 0.3m;

            // ✅ KPI kỳ trước
            var prevSales = await previousOrders.SumAsync(o => (decimal?)o.TotalAmount) ?? 0;
            var prevItems = await _context.OrderItems
                .Where(oi => previousOrders.Any(o => o.OrderId == oi.OrderId))
                .SumAsync(oi => (int?)oi.Quantity) ?? 0;
            var prevCustomers = await previousOrders.Select(o => o.CustomerId).Distinct().CountAsync();

            decimal prevProfit = prevSales * 0.3m;

            // ✅ Hàm tính % thay đổi an toàn
            decimal Percent(decimal current, decimal previous)
                => previous == 0 ? 100 : Math.Round(((current - previous) / previous) * 100, 2);

            return new StatisticsDto
            {
                TotalSalesAmount = totalSales,
                TotalSalesAmountChangePercent = Percent(totalSales, prevSales),

                TotalProductSales = totalItems,
                TotalProductSalesChangePercent = Percent(totalItems, prevItems),

                TotalCustomers = totalCustomers,
                TotalCustomersChangePercent = Percent(totalCustomers, prevCustomers),

                NetProfit = netProfit,
                NetProfitChangePercent = Percent(netProfit, prevProfit)
            };
        }
    }
    public class StatisticsDto
    {
        public decimal TotalSalesAmount { get; set; }
        public decimal TotalSalesAmountChangePercent { get; set; }

        public int TotalProductSales { get; set; }
        public decimal TotalProductSalesChangePercent { get; set; }

        public int TotalCustomers { get; set; }
        public decimal TotalCustomersChangePercent { get; set; }

        public decimal NetProfit { get; set; }
        public decimal NetProfitChangePercent { get; set; }
    }


}
