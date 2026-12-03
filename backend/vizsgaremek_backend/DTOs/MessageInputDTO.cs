namespace vizsgaremek_backend.DTOs
{
    public class MessageInputDTO
    {
        public int SenderId { get; set; }
        public int ReceiverId { get; set; }
        public string Content { get; set; }
    }
}