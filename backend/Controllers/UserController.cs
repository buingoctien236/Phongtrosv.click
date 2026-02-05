using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using backend.Data;
using Microsoft.AspNetCore.Mvc;
using backend.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Cryptography;
using System.Text;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly DataContext _context;
        public UserController(DataContext context)
        {
            _context = context;
        }

        // Lấy tất cả user
        [HttpGet()]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<User>>> GetUser()
        {
            var users = await _context.Users.ToListAsync();
            return Ok(users);
        }

        [Authorize]
        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUserById(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }
            return Ok(user);
        }

        // Xóa user
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            // Kiểm tra không cho xóa admin
            if (user.Role == "Admin")
            {
                return BadRequest("Không thể xóa tài khoản Admin");
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xóa user thành công" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("reset-password/{id}")]
        public async Task<IActionResult> ResetPassword(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }


            using var hmac = new HMACSHA512();
            user.PasswordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes("111111"));
            user.PasswordSalt = hmac.Key;

            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã đặt lại mật khẩu về 111111" });
        }


        [Authorize(Roles = "Admin")]
        [HttpGet("admin/users")]
        public async Task<ActionResult> GetUsersForAdmin([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var totalUsers = await _context.Users.CountAsync();
            var users = await _context.Users
                .OrderBy(u => u.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Phone,
                    u.Zalo,
                    u.Role,
                    u.Diamond,

                })
                .ToListAsync();

            return Ok(new
            {
                TotalCount = totalUsers,
                Page = page,
                PageSize = pageSize,
                Users = users
            });
        }
    }
}