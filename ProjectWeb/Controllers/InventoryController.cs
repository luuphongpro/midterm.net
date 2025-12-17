using Microsoft.AspNetCore.Mvc;

namespace RetailShop.Client.Controllers
{
    public class InventoryController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}