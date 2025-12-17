using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Services;
using ProjectWeb.Models;
using ProjectWeb.Data;

namespace ProjectWeb.Controllers
{
    [Route("Customer")]
    public class CustomerController : Controller
    {
        private readonly CustomerService _service;

        public CustomerController(CustomerService service)
        {
            _service = service;
        }
        public async Task<IActionResult> Index()
        {
            var data = await _service.GetAllAsync();
            return View(data);
        }
        // GET /Customer/Search?keyword=abc
        [HttpGet("Search")]
        public async Task<IActionResult> Search(string keyword)
        {
            var data = await _service.Search(keyword);
            return Json(data.Select(c => new { id = c.CustomerId, name = c.Name, phone = c.Phone }));
        }

        // POST /Customer/Save
        [HttpPost("Save")]
        public async Task<IActionResult> Save([FromBody] Customer customer)
        {
            if (!ModelState.IsValid)
                return BadRequest("Invalid data");

            await _service.SaveAsync(customer);
            return Ok();
        }
        [HttpDelete]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok();
        }
    }
}
