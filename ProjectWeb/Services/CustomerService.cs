using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;

namespace ProjectWeb.Services;

public class CustomerService
{
    private readonly StoreManagementContext _context;

    public CustomerService(StoreManagementContext context)
    {
        _context = context;
    }

    public async Task<List<Customer>> GetAllPaymentAsync()
    {
        return await _context.Customers.ToListAsync();
    }
    public async Task<List<Customer>> GetAllAsync()
    {
        return await _context.Customers
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
    }

    public async Task<List<Customer>> Search(string keyword)
    {
        keyword = keyword?.Trim() ?? "";

        return await _context.Customers
            .Where(c => c.Name.Contains(keyword) || c.Phone.Contains(keyword))
            .ToListAsync();
    }

    // public async Task<Customer> Create(Customer customer)
    // {
    //     _context.Customers.Add(customer);
    //     await _context.SaveChangesAsync();
    //     return customer;
    // }
    public async Task SaveAsync(Customer customer)
    {
        if (customer.CustomerId == 0)
        {
            customer.CreatedAt = DateTime.Now;
            _context.Customers.Add(customer);
        }
        else
        {
            var existing = await _context.Customers.FindAsync(customer.CustomerId);
            if (existing == null) throw new Exception("Customer not found");

            existing.Name = customer.Name;
            existing.Phone = customer.Phone;
            existing.Email = customer.Email;
            existing.Address = customer.Address;
        }

        await _context.SaveChangesAsync();
    }
    public async Task DeleteAsync(int id)
    {
        var c = await _context.Customers.FindAsync(id);
        if (c == null) throw new Exception("Customer not found");

        _context.Customers.Remove(c);
        await _context.SaveChangesAsync();
    }
}
