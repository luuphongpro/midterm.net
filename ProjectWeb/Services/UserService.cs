using Microsoft.EntityFrameworkCore;
using ProjectWeb.Data;
using System.Security.Cryptography;
using System.Text;

namespace ProjectWeb.Services
{
    public class UserService
    {
        private readonly StoreManagementContext _context;

        public UserService(StoreManagementContext context)
        {
            _context = context;
        }

        public async Task<List<User>> GetAllAsync()
        {
            return await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();
        }

        public async Task SaveAsync(User user)
        {
            if (user.UserId == 0)
            {
                user.CreatedAt = DateTime.Now;
                user.Password = HashPassword(user.Password);
                _context.Users.Add(user);
            }
            else
            {
                var existing = await _context.Users.FindAsync(user.UserId);
                if (existing == null) throw new Exception("User not found");

                existing.FullName = user.FullName;
                existing.Role = user.Role;
                
                // Chỉ cập nhật password nếu truyền từ UI
                if (!string.IsNullOrWhiteSpace(user.Password))
                    existing.Password = HashPassword(user.Password);
            }

            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var u = await _context.Users.FindAsync(id);
            if (u == null) throw new Exception("User not found");

            _context.Users.Remove(u);
            await _context.SaveChangesAsync();
        }

        private string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var hashed = sha.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashed);
        }
    }
}
