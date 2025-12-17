using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;

public class PaymentServices
{
    private readonly StoreManagementContext _context;

    public PaymentServices(StoreManagementContext context)
    {
        _context = context;
    }

    public async Task<List<Payment>> GetAllPaymentAsync()
    {
        return await _context.Payments.ToListAsync();
    }
}
