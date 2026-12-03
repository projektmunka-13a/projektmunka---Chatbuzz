using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using vizsgaremek_backend.DTOs;
using vizsgaremek_backend.Models;

namespace vizsgaremek_backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MessagesController : ControllerBase
    {
        private readonly VizsgaremekAbV1Context _context;

        public MessagesController(VizsgaremekAbV1Context context)
        {
            _context = context;
        }

        [HttpGet("GetConversations/{userId}")]
        public async Task<IActionResult> GetConversationsAsync(int userId)
        {
            try
            {
                var uzenetek = await _context.Messages.Include(m => m.Sender).Include(m => m.Receiver)
                    .Where(m => m.SenderId == userId || m.ReceiverId == userId)
                    .OrderByDescending(m => m.CreatedAt)
                    .ToListAsync();

                var result = uzenetek.GroupBy(m => m.SenderId == userId ? m.ReceiverId : m.SenderId)
                    .Select(g => new ConversationDTO
                    {
                        PartnerId = g.Key,
                        PartnerUsername = g.First().SenderId == userId ? g.First().Receiver.Username : g.First().Sender.Username,
                        PartnerProfilePic = g.First().SenderId == userId ? g.First().Receiver.ProfilePic : g.First().Sender.ProfilePic,
                        LastMessage = g.First().Content,
                        LastMessageAt = g.First().CreatedAt
                    }).ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("GetConversation/{userId}/{otherUserId}")]
        public async Task<IActionResult> GetConversationAsync(int userId, int otherUserId)
        {
            try
            {
                var result = await _context.Messages.Include(m => m.Sender)
                    .Where(m => (m.SenderId == userId && m.ReceiverId == otherUserId) ||
                                (m.SenderId == otherUserId && m.ReceiverId == userId))
                    .OrderBy(m => m.CreatedAt)
                    .Select(m => new MessageDTO
                    {
                        Id = m.Id,
                        SenderId = m.SenderId,
                        ReceiverId = m.ReceiverId,
                        SenderUsername = m.Sender.Username,
                        Content = m.Content,
                        CreatedAt = m.CreatedAt
                    }).ToListAsync();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPost("Post")]
        public async Task<IActionResult> PostMessagesAsync([FromBody] MessageInputDTO ujUzenet)
        {
            try
            {
                var uzenet = new Message
                {
                    SenderId = ujUzenet.SenderId,
                    ReceiverId = ujUzenet.ReceiverId,
                    Content = ujUzenet.Content
                };

                await _context.Messages.AddAsync(uzenet);
                await _context.SaveChangesAsync();
                return Ok("Sikeres mentés");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteMessagesAsync(int id)
        {
            try
            {
                var toDelete = await _context.Messages.FindAsync(id);
                if (toDelete == null)
                {
                    return NotFound("Hiányzó üzenet");
                }

                _context.Messages.Remove(toDelete);
                await _context.SaveChangesAsync();
                return Ok("Sikeres törlés");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}