import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserIcon,
  HeartIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import logo from '../../../logo.png';

const Navbar: React.FC = () => {
  const { username, role, diamond, logout } = useAuth();

  return (
    <nav className="bg-white fixed top-0 left-0 right-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-16">

          {/* LEFT */}
          <div className="flex items-center space-x-8">
            {/* LOGO */}
            <Link to="/" className="flex items-center">
              <img
                src={logo}
                alt="Phongtrosv"
                className="h-16 w-auto object-contain"
              />
            </Link>

            <Link className="text-lg font-medium text-gray-800 hover:text-blue-600 transition" to="/">
              Trang chủ
            </Link>

            <Link className="text-lg font-medium text-gray-800 hover:text-blue-600 transition" to="/posts">
              Phòng trọ
            </Link>

            <Link className="text-lg font-medium text-gray-800 hover:text-blue-600 transition" to="/news">
              Tin tức
            </Link>

            {username && role === 'User' && (
              <>
                <Link
                  to="/my-posts"
                  className="text-lg font-medium text-gray-800 hover:text-blue-600 transition"
                >
                  Bài đăng của tôi
                </Link>
                <Link
                  to="/qrpay"
                  className="text-lg font-medium text-gray-800 hover:text-blue-600 transition"
                >
                  Nạp tiền
                </Link>
                 

                {/* NÚT ĐĂNG BÀI */}
                <Link
                  to="/create-post"
                  className="ml-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-base font-semibold hover:bg-blue-700 transition shadow-sm"
                >
                  Đăng bài
                </Link>
              </>
            )}
            {username && role === 'Admin' && (
              <>
                <Link
                  to="/admin-post"
                  className="text-lg font-medium text-gray-800 hover:text-blue-600 transition"
                >
                  Bài đăng duyệt
                </Link>
               
              </>
            )}
          </div>

          {/* SPACER */}
          <div className="flex-1"></div>

          {/* RIGHT */}
          {!username && (
            <Link
              to="/login"
              className="text-lg font-semibold text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition"
            >
              Đăng nhập
            </Link>
          )}

          {username && role === 'User' && (
            <div className="flex items-center space-x-6 relative group mr-12">
              <Link to="/flpost" className="text-gray-700 hover:text-blue-600 transition">
                <HeartIcon className="h-7 w-7 hover:text-red-500 hover:bg-red-50" />
              </Link>

              <button className="flex items-center space-x-3 text-gray-800">
                <UserIcon className="h-7 w-7" />
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-base font-medium">{username}</span>
                  <span className="text-sm text-yellow-500">💎 {diamond}</span>
                </div>
              </button>

              <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-lg shadow-lg py-2 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition">
                <Link to="/change-password" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Đổi mật khẩu</Link>
                <Link to="/update-profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Cập nhật thông tin</Link>
                <Link to="/my-transactions" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Giao dịch của tôi</Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-base text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          )}

          {username && role === 'Admin' && (
            <div className="relative group">
              <button className="flex items-center space-x-3 text-gray-800 mr-12">
                <UserIcon className="h-7 w-7" />
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-base font-semibold">Admin</span>
                  
                </div>
              </button>

              <div className="absolute right-0 top-full mt-2 w-max bg-white rounded-lg shadow-lg  invisible opacity-0 group-hover:visible group-hover:opacity-100 transition">
                
                 <Link
                  to="/newsmanager"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Quản lý tin tức
                </Link>

                <Link
                  to="/admin-users"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Quản lý người dùng
                </Link>
                
                <Link
                  to="/admin-payments"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Quản lý giao dịch
                </Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-base text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
