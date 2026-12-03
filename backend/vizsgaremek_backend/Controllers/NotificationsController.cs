using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using vizsgaremek_backend.DTOs;
using vizsgaremek_backend.Models;

namespace vizsgaremek_backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NotificationsController : ControllerBase
    {
        private readonly VizsgaremekAbV1Context _context;

        public NotificationsController(VizsgaremekAbV1Context context)
        {
            _context = context;
        }

        [HttpGet("GetByUser/{userId}")]
        public async Task<IActionResult> GetByUserAsync(int userId)
        {
            try
            {
                var likes = await _context.PostLikes.Include(l => l.User).Include(l => l.Post)
                    .Where(l => l.Post.UserId == userId && l.UserId != userId)
                    .Select(l => new NotificationDTO
                    {
                        Type = "like",
                        FromUserId = l.UserId,
                        FromUsername = l.User.Username,
                        FromProfilePic = l.User.ProfilePic,
                        PostId = l.PostId,
                        FriendshipId = null,
                        Content = null,
                        CreatedAt = l.CreatedAt
                    }).ToListAsync();

                var comments = await _context.Comments.Include(c => c.User).Include(c => c.Post)
                    .Where(c => c.Post.UserId == userId && c.UserId != userId)
                    .Select(c => new NotificationDTO
                    {
                        Type = "comment",
                        FromUserId = c.UserId,
                        FromUsername = c.User.Username,
                        FromProfilePic = c.User.ProfilePic,
                        PostId = c.PostId,
                        FriendshipId = null,
                        Content = c.Content,
                        CreatedAt = c.CreatedAt
                    }).ToListAsync();

                var requests = await _context.Friendships.Include(f => f.Requester)
                    .Where(f => f.Status == "pending" && f.AddresseeId == userId)
                    .Select(f => new NotificationDTO
                    {
                        Type = "friend_request",
                        FromUserId = f.RequesterId,
                        FromUsername = f.Requester.Username,
                        FromProfilePic = f.Requester.ProfilePic,
                        PostId = null,
                        FriendshipId = f.Id,
                        Content = null,
                        CreatedAt = f.CreatedAt
                    }).ToListAsync();

                var result = likes.Concat(comments).Concat(requests).OrderByDescending(n => n.CreatedAt).ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}