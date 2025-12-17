using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

public class JwtMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _config;

    public JwtMiddleware(RequestDelegate next, IConfiguration config)
    {
        _next = next;
        _config = config;
    }

    public async Task Invoke(HttpContext context)
    {
        var path = context.Request.Path.ToString();
        if (path.Contains('.') &&
            !path.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
        {
            await _next(context);
            return;
        }
        var endpoint = context.GetEndpoint();
        var actionDescriptor = endpoint?.Metadata.GetMetadata<ControllerActionDescriptor>();
        if (actionDescriptor == null)
        {
            await _next(context);
            return;
        }

        var token = context.Request.Cookies["AuthToken"];
        if (!string.IsNullOrEmpty(token))
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_config["Jwt:Key"]);

            try
            {
                var principal = tokenHandler.ValidateToken(token, new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = _config["Jwt:Issuer"],
                    ValidateAudience = true,
                    ValidAudience = _config["Jwt:Audience"],
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateLifetime = true
                }, out _);

                context.User = principal;

                var lowerPath = path.ToLower();

                if (lowerPath.StartsWith("/orderhistory") ||
                    lowerPath.StartsWith("/customer") ||
                    lowerPath.StartsWith("/user") ||
                    lowerPath.StartsWith("/setup") ||
                    lowerPath.StartsWith("/inventory")

                    )
                {
                    var role = context.User.FindFirst(ClaimTypes.Role)?.Value;
                    Console.WriteLine("User Role: " + role);

                    if (string.IsNullOrEmpty(role) || role != "admin")
                    {
                        context.Response.Redirect("/AccessDenied");
                        return;
                    }
                }
            }
            catch
            {
                context.Response.Cookies.Delete("AuthToken");
                context.Response.Redirect("/Auth/Login");
                return;
            }
        }
        else
        {
            // Không có token và không thuộc Auth
            if (!context.Request.Path.StartsWithSegments("/Auth"))
            {
                context.Response.Redirect("/Auth/Login");
                return;
            }
        }

        await _next(context);
    }
}
