using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ChatBuzz_admin_wpf.DTOs
{
    internal class FriendsById
    {
        public int FriendshipId { get; set; }
        public int UserId { get; set; }
        public string Username { get; set; }
        public string Email { get; set; }
        public string ProfilePic { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
