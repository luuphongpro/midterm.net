using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;

namespace ProjectWeb.Services
{
    public class SupplierService
    {
        private readonly StoreManagementContext _context;

        public SupplierService(StoreManagementContext context)
        {
            _context = context;
        }

        public async Task<List<Supplier>> GetAllAsync()
        {
            return await _context.Suppliers
                .OrderBy(s => s.Name)
                .ToListAsync();
        }

        public async Task<Supplier?> GetByIdAsync(int id)
        {
            return await _context.Suppliers.FindAsync(id);
        }

        public async Task SaveAsync(Supplier supplier)
        {
            if (supplier.SupplierId == 0)
            {
                await _context.Suppliers.AddAsync(supplier);
            }
            else
            {
                _context.Suppliers.Update(supplier);
            }

            await _context.SaveChangesAsync();
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var s = await _context.Suppliers.FindAsync(id);
            if (s == null) return false;

            _context.Suppliers.Remove(s);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
