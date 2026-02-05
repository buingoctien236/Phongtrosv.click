using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace backend.DTOs
{
    public class RegisterDTO
    {

        public required string Email { get; set; }
        public required string Password { get; set; }
        public required string Username { get; set; }
        public required string Phone { get; set; }
        public required string Zalo { get; set; }
    }
}