using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using vizsgaremek_backend.DTOs;
using vizsgaremek_backend.Models;

namespace vizsgaremek_backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FriendshipsController : ControllerBase
    {
        private readonly VizsgaremekAbV1Context _context;

        public FriendshipsController(VizsgaremekAbV1Context context)
        {
            _context = context;
        }
        [HttpGet("GetFriends/{userId}")]
        public async Task<IActionResult> GetFriendsAsync(int userId)
        {
            try
            {
                var result = await _context.Friendships.Include(f => f.Requester).Include(f => f.Addressee)
                    .Where(f => f.Status == "accepted" && (f.RequesterId == userId || f.AddresseeId == userId))
                    .Select(f => new FriendDTO
                    {
                        FriendshipId = f.Id,
                        UserId = f.RequesterId == userId ? f.AddresseeId : f.RequesterId,
                        Username = f.RequesterId == userId ? f.Addressee.Username : f.Requester.Username,
                        Email = f.RequesterId == userId ? f.Addressee.Email : f.Requester.Email,
                        ProfilePic = f.RequesterId == userId ? f.Addressee.ProfilePic : f.Requester.ProfilePic,
                        CreatedAt = f.CreatedAt
                    }).ToListAsync();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("GetPending/{userId}")]
        public async Task<IActionResult> GetPendingAsync(int userId)
        {
            try
            {
                var result = await _context.Friendships.Include(f => f.Requester)
                    .Where(f => f.Status == "pending" && f.AddresseeId == userId)
                    .Select(f => new FriendDTO
                    {
                        FriendshipId = f.Id,
                        UserId = f.RequesterId,
                        Username = f.Requester.Username,
                        Email = f.Requester.Email,
                        ProfilePic = f.Requester.ProfilePic,
                        CreatedAt = f.CreatedAt
                    }).ToListAsync();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("GetStatus/{userId}/{otherUserId}")]
        public async Task<IActionResult> GetStatusAsync(int userId, int otherUserId)
        {
            try
            {
                var kapcsolat = await _context.Friendships.FirstOrDefaultAsync(f =>
                    (f.RequesterId == userId && f.AddresseeId == otherUserId) ||
                    (f.RequesterId == otherUserId && f.AddresseeId == userId));

                var result = new FriendshipStatusDTO
                {
                    Status = "none",
                    FriendshipId = null
                };

                if (kapcsolat != null && kapcsolat.Status == "accepted")
                {
                    result.Status = "friends";
                    result.FriendshipId = kapcsolat.Id;
                }
                else if (kapcsolat != null && kapcsolat.Status == "pending" && kapcsolat.RequesterId == userId)
                {
                    result.Status = "sent";
                    result.FriendshipId = kapcsolat.Id;
                }
                else if (kapcsolat != null && kapcsolat.Status == "pending" && kapcsolat.AddresseeId == userId)
                {
                    result.Status = "received";
                    result.FriendshipId = kapcsolat.Id;
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPost("Post")]
        public async Task<IActionResult> PostFriendshipsAsync([FromBody] FriendshipInputDTO ujKeres)
        {
            try
            {
                if (ujKeres.RequesterId == ujKeres.AddresseeId)
                {
                    return BadRequest("Magadnak nem küldhetsz kérést");
                }

                var letezo = await _context.Friendships.FirstOrDefaultAsync(f =>
                    (f.RequesterId == ujKeres.RequesterId && f.AddresseeId == ujKeres.AddresseeId) ||
                    (f.RequesterId == ujKeres.AddresseeId && f.AddresseeId == ujKeres.RequesterId));

                if (letezo != null && letezo.Status != "rejected")
                {
                    return Conflict("Már barátok vagytok, vagy van függő kérés");
                }

                if (letezo != null)
                {
                    _context.Friendships.Remove(letezo);
                    await _context.SaveChangesAsync();
                }

                var keres = new Friendship
                {
                    RequesterId = ujKeres.RequesterId,
                    AddresseeId = ujKeres.AddresseeId,
                    Status = "pending"
                };

                await _context.Friendships.AddAsync(keres);
                await _context.SaveChangesAsync();
                return Ok("Kérés elküldve");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPut("Accept/{id}")]
        public async Task<IActionResult> AcceptAsync(int id)
        {
            try
            {
                var keres = await _context.Friendships.FindAsync(id);
                if (keres == null)
                {
                    return NotFound("Hiányzó kérés");
                }

                keres.Status = "accepted";
                await _context.SaveChangesAsync();
                return Ok("Kérés elfogadva");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPut("Reject/{id}")]
        public async Task<IActionResult> RejectAsync(int id)
        {
            try
            {
                var keres = await _context.Friendships.FindAsync(id);
                if (keres == null)
                {
                    return NotFound("Hiányzó kérés");
                }

                keres.Status = "rejected";
                await _context.SaveChangesAsync();
                return Ok("Kérés elutasítva");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteFriendshipsAsync(int id)
        {
            try
            {
                var toDelete = await _context.Friendships.FindAsync(id);
                if (toDelete == null)
                {
                    return NotFound("Hiányzó kapcsolat");
                }

                _context.Friendships.Remove(toDelete);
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