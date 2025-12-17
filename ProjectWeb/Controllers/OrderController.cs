using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Models;
using ProjectWeb.Services;

namespace ProjectWeb.Controllers
{
    [Route("Order")]
    public class OrderController : Controller
    {
        private readonly OrderService _service;

        public OrderController(OrderService service)
        {
            _service = service;
        }

        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] OrderRequest req)
        {
            if (!ModelState.IsValid) return BadRequest("Invalid order");

            int orderId = await _service.CreateOrderAsync(req);

            return Json(new { orderId });
        }
        [HttpGet("Report-Today")]
        public async Task<IActionResult> ReportToday()
        {
            var result = await _service.GetTodayPaymentSummary();
            return Json(result);
        }
        //[GET] /Order/Today
        [HttpGet("Today")]
        public async Task<IActionResult> Today()
        {
            var data = await _service.GetTodayOrdersAsync();
            return Json(data);
        }
        //[GET] /Order/GetOrders
        [HttpGet("GetOrders")]
        public async Task<IActionResult> GetOrders(DateTime? start, DateTime? end)
        {
            var orders = await _service.GetOrdersAsync(start, end);
            return Json(orders);
        }

        public async Task<IActionResult> Detail(int id)
        {
            var order = await _service.GetOrderDetailAsync(id);
            if (order == null) return NotFound();

            return View("OrderDetail", order);
        }
        
        [HttpGet("GetStatistics")]
        public async Task<IActionResult> GetStatistics(DateTime? start, DateTime? end)
        {
            var stats = await _service.GetStatisticsAsync(start, end);
            return Json(stats);
        }
    }
}
