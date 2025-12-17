using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;
public class PromotionService
{
    private readonly StoreManagementContext _context;

    public PromotionService(StoreManagementContext context)
    {
        _context = context;
    }

    public IEnumerable<Promotion> GetAll()
        => _context.Promotions.OrderByDescending(p => p.PromoId).ToList();

    public Promotion? GetById(int id)
        => _context.Promotions.Find(id);

    public Promotion? GetByCode(string code)
        => _context.Promotions.FirstOrDefault(p => p.PromoCode == code);

    public void Create(Promotion promo)
    {
        try
        {
            _context.Promotions.Add(promo);
            _context.SaveChanges();
        }
        catch (Exception ex)
        {
            throw new Exception("DB error: " + ex.Message, ex);
        }
    }

    public void Update(Promotion promo)
    {
        _context.Promotions.Update(promo);
        _context.SaveChanges();
    }

    public void Delete(int id)
    {
        var promo = _context.Promotions.Find(id);
        if (promo != null)
        {
            _context.Promotions.Remove(promo);
            _context.SaveChanges();
        }
    }
    public List<Promotion> GetFiltered(string? code, string? type)
    {
        var query = _context.Promotions.AsQueryable();

        if (!string.IsNullOrEmpty(code))
        {
            query = query.Where(p => p.PromoCode.Contains(code));
        }

        if (!string.IsNullOrEmpty(type))
        {
            query = query.Where(p => p.DiscountType == type);
        }

        return query.OrderByDescending(p => p.PromoId).ToList();
    }

}
