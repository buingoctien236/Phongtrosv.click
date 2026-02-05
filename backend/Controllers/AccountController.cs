using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using backend.Data;
using Microsoft.AspNetCore.Mvc;
using backend.Entities;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;
using backend.DTOs;
using backend.Interfaces;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
namespace backend.Controllers

{
    [ApiController]
    [Route("api/[controller]")]
    public class AccountController : ControllerBase
    {
        private readonly ITokenService _tokenService;
        private readonly DataContext _context;

        public AccountController(DataContext context, ITokenService tokenService)
        {
            _tokenService = tokenService;
            _context = context;
        }

        // Đăng ký
        [HttpPost("register")]
        public async Task<ActionResult<UserDTO>> Register(RegisterDTO registerDTO)
        {
            if (await UserExists(registerDTO.Email))
                return BadRequest("Email is already taken");

            using var hmac = new HMACSHA512();

            var user = new User
            {
                Email = registerDTO.Email,
                Username = registerDTO.Username,
                PasswordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(registerDTO.Password)),
                PasswordSalt = hmac.Key,
                Phone = registerDTO.Phone,
                Zalo = registerDTO.Zalo
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return new UserDTO
            {
                Username = user.Username,
                Role = user.Role,
                Diamond = user.Diamond,
                Token = _tokenService.CreateToken(user)
            };
        }

        private async Task<bool> UserExists(string email)
        {
            return await _context.Users.AnyAsync(u => u.Email == email);
        }

        // Đăng nhập
        [HttpPost("login")]
        public async Task<ActionResult<UserDTO>> Login(LoginDTO loginDTO)
        {
            var user = await _context.Users.SingleOrDefaultAsync(u => u.Email == loginDTO.Email);

            if (user == null)
                return Unauthorized("Invalid email");

            if (user.PasswordSalt == null || user.PasswordHash == null)
                return Unauthorized("User credentials are invalid.");


            using var hmac = new HMACSHA512(user.PasswordSalt);

            var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(loginDTO.Password));


            for (int i = 0; i < computedHash.Length; i++)
            {
                if (computedHash[i] != user.PasswordHash[i])
                    return Unauthorized("Invalid password");
            }

            return new UserDTO
            {
                Username = user.Username,
                Role = user.Role,
                Diamond = user.Diamond,

                Token = _tokenService.CreateToken(user)
            };
        }
        
        [HttpPost("change-password")]
        public async Task<ActionResult> ChangePassword(ChangePasswordDTO changePasswordDTO)
        {
            try
            {
                // Lấy userId từ token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim))
                    return Unauthorized("Token hết hạn vui lòng đăng nhập lại");

                var userId = int.Parse(userIdClaim);
                var user = await _context.Users.FindAsync(userId);

                if (user == null)
                    return Unauthorized("Không tìm thấy người dùng");

                // check new pass va confirm pass
                if (changePasswordDTO.NewPassword != changePasswordDTO.ConfirmPassword)
                    return BadRequest("New password and confirm password do not match");

                // check current pass
                if (user.PasswordSalt == null || user.PasswordHash == null)
                    return BadRequest("User credentials are invalid");

                using var hmac = new HMACSHA512(user.PasswordSalt);
                var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(changePasswordDTO.CurrentPassword));

                for (int i = 0; i < computedHash.Length; i++)
                {
                    if (computedHash[i] != user.PasswordHash[i])
                        return Unauthorized("Sai mật khẩu hiện tại");
                }

                // Tạo hash mới cho mật khẩu mới
                using var newHmac = new HMACSHA512();
                user.PasswordHash = newHmac.ComputeHash(Encoding.UTF8.GetBytes(changePasswordDTO.NewPassword));
                user.PasswordSalt = newHmac.Key;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Password changed successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error changing password: {ex.Message}");
            }
        }

        [Authorize]
        [HttpPut("update-profile")]
        public async Task<ActionResult<UserDTO>> UpdateProfile(UpdateProfileDTO updateProfileDTO)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                    return Unauthorized("Invalid token");

                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                    return NotFound("User not found");

                // Kiểm tra mật khẩu
                if (user.PasswordSalt == null || user.PasswordHash == null)
                    return BadRequest("User credentials are invalid");

                using var hmac = new HMACSHA512(user.PasswordSalt);
                var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(updateProfileDTO.Password));

                for (int i = 0; i < computedHash.Length; i++)
                {
                    if (computedHash[i] != user.PasswordHash[i])
                        return Unauthorized("Incorrect password");
                }

                // Cập nhật thông tin
                if (!string.IsNullOrEmpty(updateProfileDTO.Phone))
                    user.Phone = updateProfileDTO.Phone;

                if (!string.IsNullOrEmpty(updateProfileDTO.Zalo))
                    user.Zalo = updateProfileDTO.Zalo;

                await _context.SaveChangesAsync();

                return new UserDTO
                {
                    Username = user.Username,
                    Role = user.Role,
                    Diamond = user.Diamond,
                    Token = _tokenService.CreateToken(user)
                };
            }
            catch (Exception ex)
            {
                return BadRequest($"Error updating profile: {ex.Message}");
            }
        }
// lay diamond (navbar)
          [HttpGet("diamond")]
[Authorize]
public async Task<ActionResult<UserDTO>> GetCurrentUser()
{

    var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
    
    if (string.IsNullOrEmpty(userIdClaim))
        return Unauthorized();


    if (!int.TryParse(userIdClaim, out int userId))
        return Unauthorized("Invalid user ID");


    var user = await _context.Users.FindAsync(userId);
    
    if (user == null)
        return NotFound("User not found");

    return new UserDTO
    {
        Username = user.Username,
        Role = user.Role,
        Diamond = user.Diamond,
        Token = _tokenService.CreateToken(user)
    };
}
    }
}
