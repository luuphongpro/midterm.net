using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Services;
using ProjectWeb.Data;

namespace ProjectWeb.Controllers
{
    public class SupplierController : Controller
    {
        private readonly SupplierService _service;

        public SupplierController(SupplierService service)
        {
            _service = service;
        }

        public async Task<IActionResult> Index()
        {
            var suppliers = await _service.GetAllAsync();
            return View(suppliers);
        }

        [HttpPost]
        public async Task<IActionResult> Save([FromBody] Supplier supplier)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _service.SaveAsync(supplier);
            return Ok(new { message = "Saved successfully!" });
        }

        [HttpDelete]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _service.DeleteAsync(id);
            if (!success) return NotFound();

            return Ok(new { message = "Deleted successfully!" });
        }
    }
}
