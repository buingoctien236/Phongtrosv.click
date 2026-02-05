using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Http;

namespace backend.Services
{
    public class CloudinaryService
    {
        private readonly Cloudinary _cloudinary;

        public CloudinaryService(IConfiguration config)
        {
            var account = new Account(
                config["Cloudinary:CloudName"],
                config["Cloudinary:ApiKey"],
                config["Cloudinary:ApiSecret"]
            );
            _cloudinary = new Cloudinary(account);
        }

        public async Task<string?> UploadFileAsync(IFormFile file)
        {   //kiem tra file2
            if (file == null || file.Length == 0) return null;
            
            using var stream = file.OpenReadStream();
            //upload file                   img
            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(file.FileName, stream),
                Type = "upload"
            };
            //gui len cloudinary
            var result = await _cloudinary.UploadAsync(uploadParams);
            
            return result.SecureUrl.AbsoluteUri;
        }
//xoa file
        public async Task<bool> DeleteFileAsync(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl)) return false;

            var uri = new Uri(imageUrl);
            var segments = uri.Segments;

            var uploadIndex = Array.FindIndex(segments, s => s.ToLower() == "upload/");
            if (uploadIndex == -1 || uploadIndex >= segments.Length - 1) return false;

            var publicIdWithExt = string.Join("", segments.Skip(uploadIndex + 1));
            var publicId = Path.GetFileNameWithoutExtension(publicIdWithExt);

            var deleteParams = new DeletionParams(publicId)
            {
                ResourceType = ResourceType.Image,
                Type = "upload",
                Invalidate = true
            };

            var result = await _cloudinary.DestroyAsync(deleteParams);
            return result.Result == "ok";
        }
//xoa nhieu file
        public async Task<List<string>> DeleteFilesAsync(List<string> imageUrls)
        {
            var deleted = new List<string>();

            foreach (var url in imageUrls)
            {
                if (await DeleteFileAsync(url))
                {
                    deleted.Add(url);
                }
            }

            return deleted;
        }
    }
}
