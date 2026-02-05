using System.Collections.Generic;
using Microsoft.AspNetCore.Http;

namespace backend.Dtos
{
    public class PostDto
    {
        public string Name { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string District { get; set; } = string.Empty;
        public string Specific { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public int? Price { get; set; }
        public int? Area { get; set; }
        public string Description { get; set; } = string.Empty;
        public required string RoomStatus { get; set; } // Standard | VIP | VVIP

        public string? NearUniversities { get; set; }
        public List<string>? Tags { get; set; }

        public List<IFormFile>? Files { get; set; }
        public int ZaloClicks { get; set; }

        public int PhoneClicks { get; set; }
    }
}
