using backend.Data;
using backend.Dtos;
using backend.Entities;
using backend.Services;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostController : ControllerBase
    {
        private readonly DataContext _context;
        private readonly CloudinaryService _cloudinaryService;
        private readonly IEmailService _emailService;
        private static readonly Dictionary<string, int> ROOM_COST = new()
{
    { "Standard", 1 },
    { "VIP", 5 },
    { "VVIP", 10 }
};

        private static readonly HashSet<string> AUTO_APPROVE = new()
{
    "VIP",
    "VVIP"
};

        public PostController(DataContext context, CloudinaryService cloudinaryService, IEmailService emailService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
            _emailService = emailService;
        }

        // Tạo bài đăng mới
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> CreatePost([FromForm] PostDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userIdClaim = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            // Lấy thông tin user để kiểm tra diamond
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return Unauthorized();
            var roomStatus = string.IsNullOrEmpty(dto.RoomStatus)
    ? "Standard"
    : dto.RoomStatus;

            if (!ROOM_COST.ContainsKey(roomStatus))
            {
                return BadRequest(new { message = "Gói đăng tin không hợp lệ" });
            }

            var cost = ROOM_COST[roomStatus];

            if (user.Diamond < cost)
            {
                return StatusCode(402, new
                {
                    message = "Số dư kim cương không đủ",
                    required = cost,
                    current = user.Diamond
                });
            }

            user.Diamond -= cost;
            _context.Users.Update(user);

            _context.Users.Update(user);

            var post = new Post
            {
                Name = dto.Name,
                City = dto.City,
                District = dto.District,
                Specific = dto.Specific,
                Location = dto.Location,
                Price = dto.Price,
                Area = dto.Area,
                Description = dto.Description,
                RoomStatus = roomStatus,
                Status = AUTO_APPROVE.Contains(roomStatus) ? "Approved" : "Pending",
                NearUniversities = dto.NearUniversities,
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };


            //tag
            if (dto.Tags != null && dto.Tags.Count > 0)
            {
                post.Tags = System.Text.Json.JsonSerializer.Serialize(
                    dto.Tags,
                    new System.Text.Json.JsonSerializerOptions
                    {
                        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
                    });
            }

            // img 1
            if (dto.Files != null && dto.Files.Count > 0)
            {
                var urls = new List<string>();
                foreach (var file in dto.Files) 
                {   //upload tung file service
                    var url = await _cloudinaryService.UploadFileAsync(file);
                    //+url3
                    if (!string.IsNullOrEmpty(url))
                        urls.Add(url);
                }

                if (urls.Count > 0)
                //sang json
                    post.Images = System.Text.Json.JsonSerializer.Serialize(urls);
            }

            _context.Posts.Add(post);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Post created successfully",
                postId = post.Id,
                newDiamond = user.Diamond // Trả về số diamond mới
            });
        }

        // ALL ADmin duyet
        [HttpGet("all")]
        [Authorize]
        public async Task<IActionResult> GetAllPosts()
        {
            var postsFromDb = await _context.Posts
                .Include(p => p.User)
                .ToListAsync();

            var posts = postsFromDb.Select(p => new
            {
                p.Id,
                p.Name,
                p.Location,
                p.Description,
                p.Status,

                p.UserId,
                UserName = p.User?.Username,
                Role = p.User?.Role,
                Email = p.User?.Email,
                Phone = p.User?.Phone,
                p.Price,
                p.Area,
                Tags = string.IsNullOrEmpty(p.Tags)
                    ? new List<string>()
                    : System.Text.Json.JsonSerializer.Deserialize<List<string>>(p.Tags)!,
                p.CreatedAt,
                p.Images
            }).ToList();

            return Ok(posts);
        }

       [HttpGet("approved")]
public async Task<IActionResult> GetPublicPosts()
{   //cap nhat VVIP qua 7 ngay
    var now = DateTime.UtcNow;

    var expiredVvipPosts = await _context.Posts
        .Where(p =>
            p.Status == "Approved" &&
            p.RoomStatus == "VVIP" &&
            EF.Functions.DateDiffDay(p.CreatedAt, now) > 7
        )
        .ToListAsync();
    //cap nhat thanh VIP
    if (expiredVvipPosts.Any())
    {
        foreach (var post in expiredVvipPosts)
        {
            post.RoomStatus = "VIP";
        }

        await _context.SaveChangesAsync();
    }

    var posts = await _context.Posts
        .Where(p => p.Status == "Approved")
        .Include(p => p.User)
        .OrderByDescending(p =>
            p.RoomStatus == "VVIP" ? 3 :
            p.RoomStatus == "VIP" ? 2 : 1)
        .ThenByDescending(p => p.CreatedAt)
        .ToListAsync();

    return Ok(posts);
}

        // Lấy bài đăng đang Pending
        [HttpGet("pending")]
        [Authorize]
        public async Task<IActionResult> GetPendingPosts()
        {
            var posts = await _context.Posts
                .Where(p => p.Status == "Pending")
                .Include(p => p.User)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(posts);
        }

        // Lấy bài đăng bị Denied
        [HttpGet("denied")]
        [Authorize]
        public async Task<IActionResult> GetDeniedPosts()
        {
            var posts = await _context.Posts
                .Where(p => p.Status == "Denied")
                .Include(p => p.User)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(posts);
        }

        // lay theo id
        [HttpGet("{id}")]
        public async Task<IActionResult> GetPostById(int id)
        {
            var post = await _context.Posts
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (post == null)
                return NotFound();
            post.Views += 1;
            await _context.SaveChangesAsync();
            var result = new
            {
                post.Id,
                post.Name,
                post.Price,
                post.Area,
                post.Location,
                post.District,
                post.Specific,
                post.Images,
                post.Tags,

                post.CreatedAt,
                post.Description,
                UserName = post.User != null ? post.User.Username : null,
                Phone = post.User != null ? post.User.Phone : null,
                Zalo = post.User != null ? post.User.Zalo : null
            };

            return Ok(result);
        }

        // Lọc filter 
        [HttpGet("approved/filter")]
        public async Task<IActionResult> Filter([FromQuery] string? city, [FromQuery] string? district,
            [FromQuery] string? minPrice, [FromQuery] string? maxPrice,
            [FromQuery] string? minArea, [FromQuery] string? maxArea, [FromQuery] string? sortBy)
        {
            var query = _context.Posts.AsQueryable();

            // Thêm điều kiện chỉ lấy bài đã được duyệt
            query = query.Where(p => p.Status == "Approved");

            if (!string.IsNullOrEmpty(city))
                query = query.Where(p => p.City == city);

            if (!string.IsNullOrEmpty(district))
                query = query.Where(p => p.District == district);

            if (int.TryParse(minPrice, out int minP))
                query = query.Where(p => p.Price >= minP);

            if (int.TryParse(maxPrice, out int maxP))
                query = query.Where(p => p.Price <= maxP);

            if (int.TryParse(minArea, out int minA))
                query = query.Where(p => p.Area >= minA);

            if (int.TryParse(maxArea, out int maxA))
                query = query.Where(p => p.Area <= maxA);

            if (!string.IsNullOrEmpty(sortBy))
            {
                if (sortBy == "price")
                    query = query.OrderBy(p => p.Price);
                else
                    query = query.OrderByDescending(p => p.CreatedAt);
            }

            var result = await query.ToListAsync();
            return Ok(result);
        }

        //search
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
            {
                var defaultPosts = await _context.Posts
                    .Where(p => p.Status == "Approved")
                    .OrderByDescending(p => p.CreatedAt)
                    .ToListAsync();
                return Ok(defaultPosts);
            }

            keyword = keyword.ToLower().Trim();

            var posts = await _context.Posts
                .Where(p => p.Status == "Approved" &&
                    (
                        p.Name.ToLower().Contains(keyword) ||
                        p.District.ToLower().Contains(keyword) ||
                        p.Location.ToLower().Contains(keyword) ||
                        (p.NearUniversities != null && p.NearUniversities.ToLower().Contains(keyword)) ||
                        p.Description.ToLower().Contains(keyword)
                    )
                )
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(posts);
        }

        //admin
        //----------------------------------------------------------------------//
        [HttpPost("{id}/approve")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Approve(int id)
        {
            var post = await _context.Posts
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (post == null) return NotFound();

            post.Status = "Approved";
            post.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _emailService.SendAsync(
                post.User?.Email ?? throw new InvalidOperationException("User is null"),
                "[Thông báo]Bài đăng của bạn trên website Phongtrosv.click đã được phê duyệt",
                $@"
            <h3>Xin chào {post.User.Username}</h3>
            <p>Bài đăng <b>{post.Name}</b> </p> <p>Giá: <span style='color:red'>{post.Price} / Tháng</span> với diện tích <span style='color:red'>{post.Area} </span>m²</p>
            <br/>
            <p>Mô tả: {post.Description}</p>
            <p>đã được <span style='color:green'>phê duyệt</span>.</p>
            <p>Bài viết hiện đã hiển thị công khai trên hệ thống.</p>
            <p>Chúc bạn tìm kiếm được khách hàng của mình <br/>Hệ thống tìm kiếm phòng trọ Phongtrosv.click</p>
        "
            );

            return Ok(new { message = "Post approved" });
        }

        [HttpPost("{id}/deny")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Deny(int id, [FromBody] DenyPostDto dto)
        {
            var post = await _context.Posts
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (post == null) return NotFound();

            post.Status = "Denied";
            post.UpdatedAt = DateTime.UtcNow;
            if (post.User != null)
            {
                post.User.Diamond += 1;
            }
            await _context.SaveChangesAsync();

            await _emailService.SendAsync(
                post.User?.Email ?? throw new InvalidOperationException("User is null"),
                "[Thông báo] Bài đăng của bạn trên website Phongtrosv.click đã bị từ chối",
                $@"
        <h3>Xin chào {post.User.Username}</h3>
        <p>Bài đăng <b>{post.Name}</b></p>
        <p>Giá: <span style='color:red'>{post.Price} / Tháng</span> — Diện tích: <span style='color:red'>{post.Area}</span> m²</p>
        <br/>
            <p>Mô tả: {post.Description}</p>
        <p>đã bị <span style='color:red'>từ chối</span>.</p>
        <p>Lý do từ chối:</p>
        <p style='color:red'><b>{dto.Reason ?? "Không có lý do cụ thể"}</b></p>
        <p>Mọi thắc mắc liên hệ hotline 0342360382.</p>
        <p>Trân trọng<br/>Phongtrosv.click</p>"
            );

            return Ok(new { message = "Post denied" });
        }


        [HttpPost("{id}/pending")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SetPending(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound();

            post.Status = "Pending";
            post.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Post set to pending" });
        }
        [HttpDelete("{id}/admin-delete")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminDeletePost(int id)
        {
            var post = await _context.Posts
    .Include(p => p.User)
    .FirstOrDefaultAsync(p => p.Id == id);

            if (post == null)
                return NotFound(new { message = "Bài đăng không tồn tại" });

            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();
            await _context.SaveChangesAsync();
            await _emailService.SendAsync(
              post.User?.Email ?? throw new InvalidOperationException("User is null"),
              "[Thông báo]Bài đăng của bạn trên website Phongtrosv.click đã bị gỡ",
              $@"
            <h3>Xin chào {post.User.Username}</h3>
            <p>Bài đăng <b>{post.Name}</b> </p> <p>Giá: <span style='color:red'>{post.Price} / Tháng</span> với diện tích <span style='color:red'>{post.Area} </span>m²</p>
            <br/>
            <p>Mô tả: {post.Description}</p>
            <p>đã được <span style='color:red'>gỡ</span>.</p>
            <p>Mọi thắc mắc liên hệ với hotline 0342360382.</p>
            <p>Trân trọng <br/>Hệ thống tìm kiếm phòng trọ Phongtrosv.click</p>
        "
          );
            return Ok(new { message = "Admin đã gỡ bài đăng" });
        }

        // Bài đăng của tôi (full data)
        [HttpGet("mine")]
        [Authorize]
        public async Task<IActionResult> GetMyPosts()
        {
            var userIdClaim = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var postsFromDb = await _context.Posts
                .Include(p => p.User)
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            var posts = postsFromDb.Select(p => new
            {
                p.Id,
                p.Name,
                p.Location,
                p.Description,
                p.Status,
                p.UserId,
                UserName = p.User?.Username,
                Role = p.User?.Role,
                Phone = p.User?.Phone,
                p.Price,
                p.Area,
                Tags = string.IsNullOrEmpty(p.Tags)
                    ? new List<string>()
                    : System.Text.Json.JsonSerializer.Deserialize<List<string>>(p.Tags)!,
                p.CreatedAt,
                p.Views,
                p.ZaloCheck,
                p.PhoneCheck,
                p.Images
            }).ToList();

            return Ok(posts);
        }

        // Xóa bài đăng
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeletePost(int id)
        {
            var userIdClaim = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();

            int userId = int.Parse(userIdClaim.Value);

            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound("Bài đăng không tồn tại");

            if (post.UserId != userId) return Forbid("Bạn không có quyền xóa bài này");

            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa bài đăng thành công" });
        }



        [HttpPost("{id}/zalo-click")]
        public async Task<IActionResult> IncreaseZaloClick(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound();

            post.ZaloCheck += 1;
            await _context.SaveChangesAsync();

            return Ok();
        }
        [HttpPost("{id}/phone-click")]
        public async Task<IActionResult> IncreasePhoneClick(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound();

            post.PhoneCheck += 1;
            await _context.SaveChangesAsync();

            return Ok();
        }

    }
}