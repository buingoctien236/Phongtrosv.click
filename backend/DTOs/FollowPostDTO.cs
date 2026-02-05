using System;

namespace backend.DTOs
{
    public class FollowPostDto
    {
        public int Id { get; set; }
        public int PostId { get; set; }
        public DateTime FollowedAt { get; set; }
    }
}
