import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { EyeIcon, EyeSlashIcon, CheckCircleIcon, PhoneIcon, ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import logo from "../../logo.png";
const UpdateProfile = () => {
    const navigate = useNavigate();
    const { username, updateProfile, refreshUserData } = useAuth();

    const [formData, setFormData] = useState({
        password: "",
        phone: "",
        zalo: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [currentInfo, setCurrentInfo] = useState({
        phone: "",
        zalo: ""
    });

    // Kiểm tra đăng nhập và load thông tin hiện tại
    useEffect(() => {
        if (!username) {
            navigate("/login");
            return;
        }

        // Load thông tin hiện tại từ localStorage hoặc API
        const loadCurrentInfo = async () => {
            try {
                // Có thể gọi API để lấy thông tin user hiện tại
                // Tạm thời lấy từ localStorage hoặc để trống
                const phone = localStorage.getItem("userPhone") || "";
                const zalo = localStorage.getItem("userZalo") || "";

                setCurrentInfo({ phone, zalo });
                setFormData(prev => ({ ...prev, phone, zalo }));
            } catch (err) {
                console.error("Failed to load user info:", err);
            }
        };

        loadCurrentInfo();
    }, [username, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        // Kiểm tra mật khẩu không được trống
        if (!formData.password.trim()) {
            setError("Vui lòng nhập mật khẩu để xác thực");
            setIsLoading(false);
            return;
        }

        // Kiểm tra số điện thoại hợp lệ nếu có
        if (formData.phone && !/^\d{9,12}$/.test(formData.phone)) {
            setError("Số điện thoại không hợp lệ (9-12 chữ số)");
            setIsLoading(false);
            return;
        }

        // Kiểm tra Zalo hợp lệ nếu có
        if (formData.zalo && !/^\d{9,12}$/.test(formData.zalo)) {
            setError("Zalo không hợp lệ (9-12 chữ số)");
            setIsLoading(false);
            return;
        }

        try {
            const success = await updateProfile(
                formData.password,
                formData.phone || undefined,
                formData.zalo || undefined
            );

            if (success) {
                setSuccess(true);
                await refreshUserData();

                // Lưu thông tin mới vào localStorage
                if (formData.phone) localStorage.setItem("userPhone", formData.phone);
                if (formData.zalo) localStorage.setItem("userZalo", formData.zalo);

                // Reset mật khẩu sau khi thành công
                setFormData(prev => ({ ...prev, password: "" }));

                setTimeout(() => {
                    navigate("/profile");
                }, 1500);
            } else {
                setError("Mật khẩu không đúng hoặc có lỗi xảy ra");
            }
        } catch (err: any) {
            setError(err.message || "Có lỗi xảy ra. Vui lòng thử lại!");
        } finally {
            setIsLoading(false);
        }
    };

    const hasChanges = () => {
        return formData.phone !== currentInfo.phone || formData.zalo !== currentInfo.zalo;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center  px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full">
                <div className="text-center ">
                    <div className="flex items-center justify-center ">
                        <img
                            src={logo}
                            alt="PhongtroSinhVien"
                            className="h-20 object-contain"
                        />
                    </div>
                </div>

                <form
                    className="bg-white p-8 rounded-2xl shadow-xl border border-orange-100"
                    onSubmit={handleSubmit}
                >
                    {error && (
                        <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg p-4">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-r-lg p-4">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-green-800 font-medium">
                                        ✅ Cập nhật thông tin thành công!
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col items-center mb-6">

                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Cập nhật thông tin
                        </h1>
                        <div className="h-1 w-20 bg-[#f4b231] rounded-full mb-4"></div>
                        <p className="text-sm text-gray-600">
                            Tài khoản: <strong className="text-[#f4b231]">{username}</strong>
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Mật khẩu xác thực */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <span className="flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-[#f4b231]" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                    </svg>
                                    Mật khẩu hiện tại (để xác thực)
                                </span>
                            </label>
                            <div className="relative">
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 pl-12 pr-10 rounded-xl border-2 border-gray-200 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#f4b231]/50 focus:border-[#f4b231] transition"
                                    placeholder="Nhập mật khẩu hiện tại"
                                />
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-[#f4b231] transition"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-[#f4b231]" />
                                    ) : (
                                        <EyeIcon className="h-5 w-5 text-gray-400 hover:text-[#f4b231]" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Số điện thoại mới */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <span className="flex items-center">
                                    <PhoneIcon className="w-4 h-4 mr-2 text-[#f4b231]" />
                                    Số điện thoại mới
                                </span>
                            </label>
                            <input
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full px-4 py-3 pl-12 rounded-xl border-2 border-gray-200 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#f4b231]/50 focus:border-[#f4b231] transition"
                                placeholder="Nhập số điện thoại mới (9-12 số)"
                            />
                            
                        </div>

                        {/* Zalo mới */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <span className="flex items-center">
                                    <ChatBubbleLeftRightIcon className="w-4 h-4 mr-2 text-[#f4b231]" />
                                    Zalo mới
                                </span>
                            </label>
                            <div className="relative">
                                <input
                                    name="zalo"
                                    type="text"
                                    value={formData.zalo}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 pl-12 rounded-xl border-2 border-gray-200 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#f4b231]/50 focus:border-[#f4b231] transition"
                                    placeholder="Nhập số Zalo mới (9-12 số)"
                                />
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-gray-400" />
                                </div>
                            </div>
                        </div>


                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-6">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition"
                        >
                            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Quay lại
                        </button>

                        <button
                            type="submit"
                            disabled={isLoading || success || !hasChanges() || !formData.password}
                            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-[#f4b231] to-orange-500 hover:from-[#f4a91c] hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f4b231] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition"
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Đang xử lý...
                                </>
                            ) : success ? (
                                <>
                                    <CheckCircleIcon className="h-5 w-5 mr-2" />
                                    Thành công
                                </>
                            ) : !hasChanges() ? (
                                "Không có thay đổi"
                            ) : (
                                "Cập nhật thông tin"
                            )}
                        </button>
                    </div>
                </form>

                {/* Footer */}
                <div className="text-center pt-6">
                    <p className="text-xs text-gray-500">
                        Cần hỗ trợ?{" "}
                        <a  href="tel:0909316890" className="text-[#f4b231] hover:text-orange-600 font-medium">
                            Liên hệ chúng tôi
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UpdateProfile;