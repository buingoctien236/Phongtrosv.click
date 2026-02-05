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
    [Route("api/[controller]")]
    [ApiController]
    public class NewsController : ControllerBase
    
    {
        private readonly DataContext _context;
        private readonly CloudinaryService _cloudinaryService;

        public NewsController(DataContext context, CloudinaryService cloudinaryService)
        {
            _context = context;
            _cloudinaryService = cloudinaryService;
        }

        // GET: api/news
        [HttpGet]
        public async Task<ActionResult<IEnumerable<News>>> GetNews()
        {
            try
            {
                var news = await _context.News
                    .OrderByDescending(n => n.CreatedAt)
                    .ToListAsync();
                return Ok(news);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi: {ex.Message}" });
            }
        }

        // GET: api/news/5
        [HttpGet("{id}")]
        public async Task<ActionResult<News>> GetNews(int id)
        {
            try
            {
                var news = await _context.News.FindAsync(id);
                
                if (news == null)
                {
                    return NotFound(new { message = "Không tìm thấy tin tức" });
                }

                return Ok(news);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi: {ex.Message}" });
            }
        }

        // POST: api/news
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<News>> CreateNews([FromForm] NewsDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Dữ liệu không hợp lệ",
                        errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage))
                    });
                }

                var news = new News
                {
                    Title = dto.Title,
                    HeaderContent = dto.HeaderContent,
                    MainContent = dto.MainContent,
                    FooterContent = dto.FooterContent,
                    CreatedAt = DateTime.Now
                    // Không có UpdatedAt
                };

                // Upload header image if provided
                if (dto.HeaderImgFile != null && dto.HeaderImgFile.Length > 0)
                {
                    var headerImgUrl = await _cloudinaryService.UploadFileAsync(dto.HeaderImgFile);
                    if (!string.IsNullOrEmpty(headerImgUrl))
                    {
                        news.HeaderImg = headerImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.HeaderImg))
                {
                    news.HeaderImg = dto.HeaderImg;
                }

                // Upload main image if provided
                if (dto.MainImgFile != null && dto.MainImgFile.Length > 0)
                {
                    var mainImgUrl = await _cloudinaryService.UploadFileAsync(dto.MainImgFile);
                    if (!string.IsNullOrEmpty(mainImgUrl))
                    {
                        news.MainImg = mainImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.MainImg))
                {
                    news.MainImg = dto.MainImg;
                }

                // Upload footer image if provided
                if (dto.FooterImgFile != null && dto.FooterImgFile.Length > 0)
                {
                    var footerImgUrl = await _cloudinaryService.UploadFileAsync(dto.FooterImgFile);
                    if (!string.IsNullOrEmpty(footerImgUrl))
                    {
                        news.FooterImg = footerImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.FooterImg))
                {
                    news.FooterImg = dto.FooterImg;
                }

                _context.News.Add(news);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Thêm tin tức thành công",
                    data = news
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new 
                { 
                    success = false, 
                    message = $"Lỗi: {ex.Message}" 
                });
            }
        }

        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateNews(int id, [FromForm] NewsUpdateDto dto)
        {
            try
            {
                var existingNews = await _context.News.FindAsync(id);
                
                if (existingNews == null)
                {
                    return NotFound(new { message = "Không tìm thấy tin tức" });
                }

                // Handle image deletions first
                var imagesToDelete = new List<string>();

                if (dto.DeleteHeaderImg && !string.IsNullOrEmpty(existingNews.HeaderImg))
                {
                    imagesToDelete.Add(existingNews.HeaderImg);
                    existingNews.HeaderImg = null;
                }

                if (dto.DeleteMainImg && !string.IsNullOrEmpty(existingNews.MainImg))
                {
                    imagesToDelete.Add(existingNews.MainImg);
                    existingNews.MainImg = null;
                }

                if (dto.DeleteFooterImg && !string.IsNullOrEmpty(existingNews.FooterImg))
                {
                    imagesToDelete.Add(existingNews.FooterImg);
                    existingNews.FooterImg = null;
                }

                // Upload new header image if provided
                if (dto.HeaderImgFile != null && dto.HeaderImgFile.Length > 0)
                {
                    // Delete old header image if exists
                    if (!string.IsNullOrEmpty(existingNews.HeaderImg) && !imagesToDelete.Contains(existingNews.HeaderImg))
                    {
                        imagesToDelete.Add(existingNews.HeaderImg);
                    }
                    
                    var headerImgUrl = await _cloudinaryService.UploadFileAsync(dto.HeaderImgFile);
                    if (!string.IsNullOrEmpty(headerImgUrl))
                    {
                        existingNews.HeaderImg = headerImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.HeaderImg))
                {
                    existingNews.HeaderImg = dto.HeaderImg;
                }

                // Upload new main image if provided
                if (dto.MainImgFile != null && dto.MainImgFile.Length > 0)
                {
                    // Delete old main image if exists
                    if (!string.IsNullOrEmpty(existingNews.MainImg) && !imagesToDelete.Contains(existingNews.MainImg))
                    {
                        imagesToDelete.Add(existingNews.MainImg);
                    }
                    
                    var mainImgUrl = await _cloudinaryService.UploadFileAsync(dto.MainImgFile);
                    if (!string.IsNullOrEmpty(mainImgUrl))
                    {
                        existingNews.MainImg = mainImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.MainImg))
                {
                    existingNews.MainImg = dto.MainImg;
                }

                // Upload new footer image if provided
                if (dto.FooterImgFile != null && dto.FooterImgFile.Length > 0)
                {
                    // Delete old footer image if exists
                    if (!string.IsNullOrEmpty(existingNews.FooterImg) && !imagesToDelete.Contains(existingNews.FooterImg))
                    {
                        imagesToDelete.Add(existingNews.FooterImg);
                    }
                    
                    var footerImgUrl = await _cloudinaryService.UploadFileAsync(dto.FooterImgFile);
                    if (!string.IsNullOrEmpty(footerImgUrl))
                    {
                        existingNews.FooterImg = footerImgUrl;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.FooterImg))
                {
                    existingNews.FooterImg = dto.FooterImg;
                }

                // Update other fields
                existingNews.Title = dto.Title;
                existingNews.HeaderContent = dto.HeaderContent;
                existingNews.MainContent = dto.MainContent;
                existingNews.FooterContent = dto.FooterContent;
                // Không có UpdatedAt

                _context.Entry(existingNews).State = EntityState.Modified;
                await _context.SaveChangesAsync();

                // Delete old images from Cloudinary after successful update
                if (imagesToDelete.Count > 0)
                {
                    try
                    {
                        await _cloudinaryService.DeleteFilesAsync(imagesToDelete);
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Lỗi xóa ảnh từ Cloudinary: {ex.Message}");
                        // Continue even if Cloudinary deletion fails
                    }
                }

                return Ok(new
                {
                    success = true,
                    message = "Cập nhật tin tức thành công",
                    data = existingNews,
                    deletedImages = imagesToDelete
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new 
                { 
                    success = false, 
                    message = $"Lỗi: {ex.Message}" 
                });
            }
        }

        // DELETE: api/news/5
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteNews(int id)
        {
            try
            {
                var news = await _context.News.FindAsync(id);
                
                if (news == null)
                {
                    return NotFound(new { message = "Không tìm thấy tin tức" });
                }

                // Collect images to delete from Cloudinary
                var imagesToDelete = new List<string>();
                
                if (!string.IsNullOrEmpty(news.HeaderImg))
                {
                    imagesToDelete.Add(news.HeaderImg);
                }
                
                if (!string.IsNullOrEmpty(news.MainImg))
                {
                    imagesToDelete.Add(news.MainImg);
                }
                
                if (!string.IsNullOrEmpty(news.FooterImg))
                {
                    imagesToDelete.Add(news.FooterImg);
                }

                // Delete from database first
                _context.News.Remove(news);
                await _context.SaveChangesAsync();

                // Delete images from Cloudinary
                if (imagesToDelete.Count > 0)
                {
                    try
                    {
                        await _cloudinaryService.DeleteFilesAsync(imagesToDelete);
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Lỗi xóa ảnh từ Cloudinary: {ex.Message}");
                        // Continue even if Cloudinary deletion fails
                    }
                }

                return Ok(new
                {
                    success = true,
                    message = "Xóa tin tức thành công",
                    deletedImages = imagesToDelete.Count
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new 
                { 
                    success = false, 
                    message = $"Lỗi: {ex.Message}" 
                });
            }
        }
[HttpGet("search")]
public async Task<IActionResult> SearchNews([FromQuery] string term)
{
    if (string.IsNullOrWhiteSpace(term))
    {
        return Ok(new List<News>());
    }

    var news = await _context.News
        .Where(n => (n.Title != null && n.Title.Contains(term)) || 
                   (n.HeaderContent != null && n.HeaderContent.Contains(term)) ||
                   (n.MainContent != null && n.MainContent.Contains(term)))
        .Take(10)
        .Select(n => new
        {
            n.Id,
            n.Title,
            n.HeaderImg,
            n.HeaderContent,
            n.MainContent,
            n.CreatedAt
        })
        .ToListAsync();
    
    return Ok(news);
}

        // POST: api/news/upload-image (Upload single image)
        [HttpPost("upload-image")]
        public async Task<IActionResult> UploadImage([FromForm] IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Không có file ảnh"
                    });
                }

                // Validate file type
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

                if (!allowedExtensions.Contains(extension))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Định dạng file không hợp lệ. Chỉ chấp nhận: .jpg, .jpeg, .png, .gif, .webp"
                    });
                }

                // Validate file size (max 5MB)
                if (file.Length > 5 * 1024 * 1024)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "File vượt quá kích thước cho phép (5MB)"
                    });
                }

                var imageUrl = await _cloudinaryService.UploadFileAsync(file);

                if (string.IsNullOrEmpty(imageUrl))
                {
                    return StatusCode(500, new
                    {
                        success = false,
                        message = "Không thể upload ảnh"
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Upload ảnh thành công",
                    imageUrl = imageUrl
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Lỗi server: {ex.Message}"
                });
            }
        }
    }
}