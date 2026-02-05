using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Entities;
using backend.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Thêm attribute này để yêu cầu xác thực
    public class FollowPostController : ControllerBase
    {
        private readonly DataContext _context;

        public FollowPostController(DataContext context)
        {
            _context = context;
        }

        // Helper method để lấy userId từ token
        private int GetUserIdFromToken()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdClaim, out int userId))
            {
                return userId;
            }
            throw new UnauthorizedAccessException("Invalid user ID in token");
        }

        [HttpPost("follow")]
        public async Task<IActionResult> FollowPost([FromBody] FollowPostDto dto)
        {
            // Lấy userId từ token thay vì từ DTO
            var userId = GetUserIdFromToken();
            
            // Kiểm tra nếu user đang tự follow bài của mình (nếu cần)
            var post = await _context.Posts.FindAsync(dto.PostId);
            if (post != null && post.UserId == userId)
            {
                return BadRequest(new { message = "Không thể theo dõi bài đăng của chính mình!" });
            }

            var existingFollow = await _context.FollowPosts
                .FirstOrDefaultAsync(x => x.UserId == userId && x.PostId == dto.PostId);

            if (existingFollow != null)
                return BadRequest(new { message = "Bạn đã theo dõi bài đăng này rồi!" });

            var follow = new FollowPost
            {
                UserId = userId,
                PostId = dto.PostId,
                FollowedAt = DateTime.UtcNow
            };

            _context.FollowPosts.Add(follow);
            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Đã theo dõi bài đăng thành công!",
                data = follow 
            });
        }

        [HttpDelete("unfollow")]
        public async Task<IActionResult> UnfollowPost(int postId)
        {
            var userId = GetUserIdFromToken();

            var follow = await _context.FollowPosts
                .FirstOrDefaultAsync(x => x.UserId == userId && x.PostId == postId);

            if (follow == null)
                return NotFound(new { message = "Không tìm thấy bản ghi theo dõi!" });

            _context.FollowPosts.Remove(follow);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã bỏ theo dõi thành công!" });
        }

        [HttpGet("check")]
        public async Task<IActionResult> CheckFollow(int postId)
        {
            var userId = GetUserIdFromToken();

            var isFollowing = await _context.FollowPosts
                .AnyAsync(x => x.UserId == userId && x.PostId == postId);

            return Ok(new { isFollowing });
        }

       [HttpGet("user")]
public async Task<IActionResult> GetUserFollows()
{
    var userId = GetUserIdFromToken();

    var follows = await _context.FollowPosts
        .Where(x => x.UserId == userId)
        .Include(f => f.Post!)
            .ThenInclude(p => p.User!)
        .OrderByDescending(f => f.FollowedAt)
        .ToListAsync();

    return Ok(follows);
}
       [HttpGet("user/{userId}")]
[AllowAnonymous]
public async Task<IActionResult> GetUserFollowsById(int userId)
{
    var follows = await _context.FollowPosts
        .Where(x => x.UserId == userId)
        .Include(f => f.Post!)
            .ThenInclude(p => p.User!)
        .OrderByDescending(f => f.FollowedAt)
        .ToListAsync();

    return Ok(follows);
}
        [HttpGet("post/{postId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPostFollowers(int postId)
        {
            var followers = await _context.FollowPosts
                .Where(x => x.PostId == postId)
                .Include(f => f.User)
                .ToListAsync();

            return Ok(followers);
        }

        [HttpGet("count")]
        public async Task<IActionResult> GetFollowCount()
        {
            var userId = GetUserIdFromToken();
            
            var count = await _context.FollowPosts
                .Where(x => x.UserId == userId)
                .CountAsync();

            return Ok(new { count });
        }
    }
}