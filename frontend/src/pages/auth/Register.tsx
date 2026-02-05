import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import logo from '../../../logo.png';
interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  zalo: string;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    zalo: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, token } = useAuth();
  const navigate = useNavigate();

  // Nếu đã login thì tự động chuyển về home
  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 3) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      setIsLoading(false);
      return;
    }

    if (formData.phone && !/^\d{9,12}$/.test(formData.phone)) {
      setError('Số điện thoại không hợp lệ (9-12 chữ số)');
      setIsLoading(false);
      return;
    }

    if (formData.zalo && !/^\d{9,12}$/.test(formData.zalo)) {
      setError('Zalo không hợp lệ (9-12 chữ số)');
      setIsLoading(false);
      return;
    }

    const success = await register(
      formData.username,
      formData.email,
      formData.password,
      formData.phone,
      formData.zalo
    );

    if (success) {
      navigate('/');
    } else {
      setError('Email đã tồn tại hoặc có lỗi xảy ra');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center  px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex items-center justify-center ">
            <img
              src={logo}
              alt="PhongtroSinhVien"
              className="h-20 object-contain"
            />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Tạo tài khoản
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Hoặc{" "}
            <Link
              to="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              đăng nhập nếu đã có tài khoản
            </Link>
          </p>
        </div>

        <form
          className="mt-8 space-y-6 bg-white p-8 rounded-2xl shadow-xl border-t-4 border-[#f4b231]"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Tên đăng nhập <span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <input
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập tên đăng nhập"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email <span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập địa chỉ email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Số điện thoại <span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                required
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Zalo<span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <input
                name="zalo"
                type="text"
                required
                value={formData.zalo}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-3 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập số Zalo"
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700">
                Mật khẩu <span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>

              </label>
              <div className="mt-1 relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 pr-10 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                  placeholder="Ít nhất 6 ký tự"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-[#f4b231]" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700">
                Xác nhận mật khẩu
                <span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <div className="mt-1 relative">
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 pr-10 rounded-xl border placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                  placeholder="Nhập lại mật khẩu"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-[#f4b231]" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl text-white font-medium bg-[#f4b231] hover:bg-[#e3a521] transition disabled:opacity-50"
          >
            {isLoading ? "Đang xử lý..." : "Tạo tài khoản"}
          </button>
        </form>
      </div>
    </div>
  );

};

export default Register;
