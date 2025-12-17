using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Services;
using ProjectWeb.Models;

namespace ProjectWeb.Controllers
{
    public class SetupController : Controller
    {
        private readonly CategoryService _categoryService;
        private readonly SupplierService _supplierService;

        public SetupController(CategoryService categoryService, SupplierService supplierService)
        {
            _categoryService = categoryService;
            _supplierService = supplierService;
        }

        public async Task<IActionResult> Index()
        {
            var vm = new InventorySetupViewModel
            {
                Categories = await _categoryService.GetAllAsync(),
                Suppliers  = await _supplierService.GetAllAsync()
            };

            return View("Setup", vm);
        }
    }
}
