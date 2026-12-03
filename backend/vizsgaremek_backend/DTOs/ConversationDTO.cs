namespace vizsgaremek_backend.DTOs
{
    public class ConversationDTO
    {
        public int PartnerId { get; set; }
        public string PartnerUsername { get; set; }
        public string? PartnerProfilePic { get; set; }
        public string LastMessage { get; set; }
        public DateTime LastMessageAt { get; set; }
    }
}