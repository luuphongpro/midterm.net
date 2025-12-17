using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Services;

namespace ProjectWeb.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LookupController : ControllerBase
    {
        private readonly CategoryService _categoryService;
        private readonly SupplierService _supplierService;

        public LookupController(CategoryService categoryService, SupplierService supplierService)
        {
            _categoryService = categoryService;
            _supplierService = supplierService;
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var list = await _categoryService.GetAllAsync();
            return Ok(list.Select(c => new { c.CategoryId, c.CategoryName }));
        }

        [HttpGet("suppliers")]
        public async Task<IActionResult> GetSuppliers()
        {
            var list = await _supplierService.GetAllAsync();
            return Ok(list.Select(s => new { s.SupplierId, s.Name }));
        }
    }
}
