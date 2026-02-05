import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { KeyIcon, EyeIcon, EyeSlashIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

const ChangePassword = () => {
  const navigate = useNavigate();
  const { username } = useAuth();
  
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Kiểm tra đăng nhập
  useEffect(() => {
    if (!username) {
      navigate("/login");
    }
  }, [username, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Kiểm tra mật khẩu mới và xác nhận
    if (formData.newPassword !== formData.confirmPassword) {
      setError("Mật khẩu mới và xác nhận không khớp");
      setIsLoading(false);
      return;
    }

    // validate
    if (formData.newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự");
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
const response = await fetch("https://phongtrosv.click/api/account/change-password", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({
    currentPassword: formData.currentPassword,
    newPassword: formData.newPassword,
    confirmPassword: formData.confirmPassword
  })
});

let errorMessage = "Đổi mật khẩu thất bại";

const contentType = response.headers.get("content-type");

if (!response.ok) {
  if (contentType && contentType.includes("application/json")) {
    const data = await response.json();
    errorMessage = data.message || errorMessage;
  } else {
    const text = await response.text();
    errorMessage = text || errorMessage;
  }
  throw new Error(errorMessage);
}

setSuccess(true);
setTimeout(() => {
  navigate("/");
}, 500);


    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra. Vui lòng thử lại!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <KeyIcon className="h-10 w-10 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">
              Đổi mật khẩu
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Cập nhật mật khẩu cho tài khoản{" "}
            <strong>{username || "Người dùng"}</strong>
          </p>
        </div>

        
      <form
        className="mt-8 space-y-6 bg-white p-8 rounded-xl shadow-md border-t-4 border-[#f4b231]"
        onSubmit={handleSubmit}
      >
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
              <p className="text-sm text-green-600">
                Đổi mật khẩu thành công!
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* Current Password */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700">
              Mật khẩu hiện tại
            </label>
            <div className="mt-1 relative">
              <input
                name="currentPassword"
                type={showPasswords.current ? "text" : "password"}
                value={formData.currentPassword}
                onChange={handleChange}
                required
                className="w-full px-3 py-3 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập mật khẩu hiện tại"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => togglePasswordVisibility("current")}
              >
                {showPasswords.current ? (
                  <EyeSlashIcon className="h-5 w-5 text-[#f4b231]" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700">
              Mật khẩu mới
            </label>
            <div className="mt-1 relative">
              <input
                name="newPassword"
                type={showPasswords.new ? "text" : "password"}
                value={formData.newPassword}
                onChange={handleChange}
                required
                className="w-full px-3 py-3 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập mật khẩu mới"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => togglePasswordVisibility("new")}
              >
                {showPasswords.new ? (
                  <EyeSlashIcon className="h-5 w-5 text-[#f4b231]" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700">
              Xác nhận mật khẩu mới
            </label>
            <div className="mt-1 relative">
              <input
                name="confirmPassword"
                type={showPasswords.confirm ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-3 py-3 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#f4b231] focus:border-[#f4b231]"
                placeholder="Nhập lại mật khẩu mới"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => togglePasswordVisibility("confirm")}
              >
                {showPasswords.confirm ? (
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
          disabled={isLoading || success}
          className="w-full py-3 rounded-md text-white font-medium bg-[#f4b231] hover:bg-[#e3a521] transition disabled:opacity-50"
        >
          {isLoading ? "Đang xử lý..." : success ? "Thành công" : "Đổi mật khẩu"}
        </button>
      </form>
      </div>
    </div>
  );
};

export default ChangePassword;