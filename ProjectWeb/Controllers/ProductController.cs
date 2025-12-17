using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Data;
using ProjectWeb.Services;
using System;
using System.Threading.Tasks;

namespace ProjectWeb.Controllers
{
    [Route("Product")]
    public class ProductController : Controller
    {
        private readonly ProductService _service;

        public ProductController(ProductService service)
        {
            _service = service;
        }
        

        [HttpGet("")]
        public IActionResult Index()
        {
            return View();
        }

        // ✅ Lấy danh sách sản phẩm (có lọc)
        [HttpGet("GetProducts")]
        public async Task<IActionResult> GetProducts(string? search, int? category, int? supplier)
        {
            var products = await _service.GetProductsAsync(search, category, supplier);
            return Json(products);
        }

        // ✅ Lưu sản phẩm (thêm hoặc sửa)
        [HttpPost("Save")]
        public async Task<IActionResult> SaveProduct([FromBody] Product product)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _service.SaveProductAsync(product);
            return Ok();
        }

        // ✅ Xóa sản phẩm
        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var result = await _service.DeleteProductAsync(id);
            if (!result)
                return NotFound();
            return Ok();
        }

        // ✅ Lấy chi tiết sản phẩm
        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _service.GetByIdAsync(id);
            if (product == null)
                return NotFound();
            return Json(product);
        }
    }
}
