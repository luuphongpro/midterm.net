using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Data;

public class PromotionController : Controller
{
    private readonly PromotionService _service;

    public PromotionController(PromotionService service)
    {
        _service = service;
    }

    public IActionResult Index(string? code, string? type)
    {
        var list = _service.GetFiltered(code, type);
        return View(list);
    }


    [HttpPost]
    public IActionResult Create([FromBody] Promotion promo)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new
            {
                success = false,
                message = "Invalid data",
                errors = ModelState.ToDictionary(
                    x => x.Key,
                    x => x.Value.Errors.Select(e => e.ErrorMessage)
                )
            });
        }

        try
        {
            _service.Create(promo);
            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                success = false,
                message = "Failed to create promotion",
                error = ex.Message
            });
        }
    }

    [HttpPost]
    public IActionResult Update([FromBody] Promotion promo)
    {
        if (!ModelState.IsValid)
            return BadRequest("Invalid data");

        _service.Update(promo);
        return Ok(new { success = true });
    }

    [HttpPost]
    public IActionResult Delete(int id)
    {
        _service.Delete(id);
        return Ok(new { success = true });
    }

    public IActionResult GetById(int id)
    {
        var p = _service.GetById(id);
        if (p == null) return NotFound();
        return Json(p);
    }
    [HttpPost]
    public IActionResult Apply([FromBody] ApplyPromoRequest request)
    {
        var promo = _service.GetByCode(request.Code);
        if (promo == null)
            return BadRequest(new { message = "Mã không tồn tại!" });

        if (promo.Status != "active")
            return BadRequest(new { message = "Mã đã bị khóa!" });

        var today = DateTime.Today;

        if (today < promo.StartDate || today > promo.EndDate)
        {
            return BadRequest(new { message = "Mã đã hết hạn!" });
        }

        if (promo.UsageLimit > 0 && promo.UsedCount >= promo.UsageLimit)
            return BadRequest(new { message = "Mã đã đạt giới hạn sử dụng!" });

        if (request.Subtotal < promo.MinOrderAmount)
            return BadRequest(new { message = $"Đơn phải từ {promo.MinOrderAmount} mới dùng mã này!" });

        decimal discountAmount = 0;

        if (promo.DiscountType == "percent")
        {
            discountAmount = request.Subtotal * (promo.DiscountValue / 100);
        }
        else
        {
            discountAmount = promo.DiscountValue;
        }

        return Ok(new
        {
            discount = discountAmount,
            message = "Áp dụng mã thành công!"
        });
    }

    // DTO
    public class ApplyPromoRequest
    {
        public string Code { get; set; }
        public decimal Subtotal { get; set; }
    }

}
