namespace backend.DTOs
{
    public class UpdateProfileDTO
    {
        public required string Password { get; set; }
        public string? Phone { get; set; }
        public string? Zalo { get; set; }
    }
}