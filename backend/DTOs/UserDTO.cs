using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace backend.DTOs
{
    public class UserDTO
    {
        public required string Username { get; set; }
        public required string Token { get; set; }
        public required string Role { get; set; }
        public  int Diamond { get; set; }

        
    }
}