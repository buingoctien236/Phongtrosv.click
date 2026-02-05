    using System;
    using System.ComponentModel.DataAnnotations;

    namespace backend.Entities
    {
        public class FollowPost
        {
            [Key]
            public int Id { get; set; }
            
            [Required]
            public int UserId { get; set; }
            
            [Required]
            public int PostId { get; set; }
            
            public DateTime FollowedAt { get; set; } = DateTime.UtcNow;
            
            // Navigation properties
            public User? User { get; set; }
            public Post? Post { get; set; }
        }
    }