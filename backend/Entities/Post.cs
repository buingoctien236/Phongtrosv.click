    using System;
    using System.Collections.Generic;
    using System.ComponentModel.DataAnnotations;

    namespace backend.Entities
    {
        public class Post
        {
            public int Id { get; set; }

            [Required, MaxLength(255)]
            public string Name { get; set; } = string.Empty;
            public string Status { get; set; } = "Pending";
            public string RoomStatus { get; set; } = "Standard";

            [Required, MaxLength(50)]
            public string City { get; set; } = string.Empty;

            [Required, MaxLength(50)]
            public string District { get; set; } = string.Empty;

            [Required, MaxLength(255)]
            public string Specific { get; set; } = string.Empty;

            [Required, MaxLength(255)]
            public string Location { get; set; } = string.Empty;

            public int? Price { get; set; }
            public int? Area { get; set; }
            public string Description { get; set; } = string.Empty;
             [MaxLength(255)]
            public string? NearUniversities { get; set; }
            public string? Tags { get; set; }

            // lưu url 
            public string? Images { get; set; }

            
            [Required, MaxLength(20)]
            

            public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
            public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
            public int Views { get; set; } = 0;
            public int ZaloCheck { get; set; } = 0;
            public int PhoneCheck { get; set; } = 0;

            // liên kết dbUser
            public int UserId { get; set; }
            public User? User { get; set; }

        }
    }
