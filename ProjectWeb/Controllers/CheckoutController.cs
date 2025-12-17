using Microsoft.AspNetCore.Mvc;

namespace ProjectWeb.Controllers
{
    public class CheckoutController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
