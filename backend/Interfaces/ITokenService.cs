using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace backend.Interfaces
{
    public interface ITokenService
    {
        string CreateToken(Entities.User user);
    }
}