using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ChatBuzz_admin_wpf
{
    public class users
    {
         public users(int id, string username, string email, string profile_pic, string bio, bool is_admin, bool is_banned, DateTime created_at)
        {
            this.id = id;
            this.username = username;
            this.email = email;
            this.profilePic = profile_pic;
            this.bio = bio;
            this.isAdmin = is_admin;
            this.isBanned = is_banned;
            this.createdAt = created_at;
        }

        public int id { get; set; }
        public string username { get; set; }
        public string email { get; set; }
        public string profilePic { get; set; }
        public string bio { get; set; }
        public bool isAdmin { get; set; }
        public bool isBanned { get; set; }
        public DateTime createdAt { get; set; }



    }
}
