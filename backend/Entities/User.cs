using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace backend.Entities
{
    public class User
    {
        public int Id { get; set; }
        public required string Username { get; set; }

        public required string Email { get; set; }
        public required string Phone { get; set; }
        public byte[]? PasswordHash { get; set; }
        public byte[]? PasswordSalt { get; set; }  //chuỗi ngẫu nhiên

        public required string Zalo { get; set; }

        public string Role { get; set; } = "User";
        public int Diamond { get; set; } = 0;
    }
}