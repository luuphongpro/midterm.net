
using Microsoft.AspNetCore.Mvc;
namespace ProjectWeb.Controllers
{

    [Route("AccessDenied")]
    public class AccessDeniedController : Controller
    {
        [HttpGet("")]
        public IActionResult Index()
        {
            return View();
        }
    }
}