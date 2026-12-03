namespace vizsgaremek_backend.DTOs
{
    public class NotificationDTO
    {
        public string Type { get; set; }
        public int FromUserId { get; set; }
        public string FromUsername { get; set; }
        public string? FromProfilePic { get; set; }
        public int? PostId { get; set; }
        public int? FriendshipId { get; set; }
        public string? Content { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}