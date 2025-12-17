using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;
using ProjectWeb.Models;

namespace ProjectWeb.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly StoreManagementContext _context;

    public HomeController(ILogger<HomeController> logger, StoreManagementContext context)
    {
        _logger = logger;
        _context = context;
    }

    // GET: /
    public async Task<IActionResult> Index()
    {
        // Lấy danh sách sản phẩm từ DB
        var products = await _context.Products.ToListAsync();
        return View(products); // Truyền model vào View
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
