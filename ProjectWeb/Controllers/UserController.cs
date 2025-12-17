using Microsoft.AspNetCore.Mvc;
using ProjectWeb.Data;
using ProjectWeb.Services;

[Route("User")]
public class UserController : Controller
{
    private readonly UserService _service;

    public UserController(UserService service)
    {
        _service = service;
    }

    [HttpGet("")]
    public async Task<IActionResult> Index()
    {
        var users = await _service.GetAllAsync();
        return View(users);
    }

    [HttpPost("Save")]
    public async Task<IActionResult> Save([FromBody] User user)
    {
        if (string.IsNullOrEmpty(user.Username))
            return BadRequest("Username is required");

        await _service.SaveAsync(user);
        return Ok();
    }

    [HttpDelete("Delete/{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return Ok();
    }
}
