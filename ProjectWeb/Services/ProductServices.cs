using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;

public class ProductService
{
    private readonly StoreManagementContext _context;

    public ProductService(StoreManagementContext context)
    {
        _context = context;
    }

    public async Task<List<Product>> GetAllProductsAsync()
    {
        return await _context.Products.ToListAsync();
    }
    public async Task<List<Product>> GetProductsAsync(string? search, int? category, int? supplier)
    {
        var query = _context.Products.AsQueryable();

        if (!string.IsNullOrEmpty(search))
            query = query.Where(p => p.ProductName.Contains(search) || p.Barcode.Contains(search));

        if (category.HasValue)
            query = query.Where(p => p.CategoryId == category);

        if (supplier.HasValue)
            query = query.Where(p => p.SupplierId == supplier);

        return await query
            .OrderByDescending(p => p.CreatedAt)
            .Include(p => p.Category)
            .Include(p => p.Supplier)
            .ToListAsync();
    }
    public async Task SaveProductAsync(Product product)
    {
        if (product.ProductId == 0)
        {
            product.CreatedAt = DateTime.Now;
            _context.Products.Add(product);
        }
        else
        {
            var existing = await _context.Products.FindAsync(product.ProductId);
            Console.WriteLine($"Name before save: {product.Unit}");

            if (existing == null)
                throw new Exception("Product not found");

            CopyNonNullProperties(product, existing);
        }

        await _context.SaveChangesAsync();
    }

    public async Task<bool> DeleteProductAsync(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null)
            return false;

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Product?> GetByIdAsync(int id)
    {
        return await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Supplier)
            .FirstOrDefaultAsync(p => p.ProductId == id);
    }
    public void CopyNonNullProperties<T>(T source, T target)
    {
        foreach (var prop in source.GetType().GetProperties())
        {
            var value = prop.GetValue(source);
            if (value != null)
                prop.SetValue(target, value);
        }

    }

}
