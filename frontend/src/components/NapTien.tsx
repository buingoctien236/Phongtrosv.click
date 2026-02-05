import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import anhnen from "../components/anhnendiamon.jpg";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
const DIAMOND_RATE = 40.00;
const API_BASE_URL = "https://phongtrosv.click/api";

const AMOUNTS = [
  { diamonds: 50, label: "50 💎" },
  { diamonds: 100, label: "100 💎" },
  { diamonds: 200, label: "200 💎" },
  { diamonds: 500, label: "500 💎" },
  { diamonds: 1000, label: "1000 💎" },
  { diamonds: 2000, label: "2000 💎" },
];

const formatVND = (value: number) => value.toLocaleString("vi-VN");
const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

// ⭐ SỬA: Lấy token trực tiếp từ localStorage
const getAuthToken = () => {
  return localStorage.getItem("token");
};

// ⭐ Helper function để fetch với token
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error("Vui lòng đăng nhập");
  }

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return response;
};

const NapTien = () => {
  const [selectedDiamonds, setSelectedDiamonds] = useState<number>(50);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderCode, setOrderCode] = useState<number | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Kiểm tra đăng nhập khi mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setResult("⚠️ Vui lòng đăng nhập để nạp tiền!");
    }
  }, []);

  // Kiểm tra thanh toán khi quay lại từ PayOS
  useEffect(() => {
    const status = searchParams.get("status");
    const code = searchParams.get("orderCode");

    if (status === "success" && code) {
      checkPaymentStatus(parseInt(code));
    } else if (status === "cancel") {
      setResult("❌ Thanh toán đã bị hủy!");
    }
  }, [searchParams]);

  const safeAmount = useMemo(() => clamp(selectedDiamonds, 1, 100000), [selectedDiamonds]);
  const moneyVND = useMemo(() => Math.round(safeAmount * DIAMOND_RATE), [safeAmount]);

  const handlePayment = async () => {
    // Kiểm tra đăng nhập
    const token = getAuthToken();
    if (!token) {
      setResult("❌ Vui lòng đăng nhập để nạp tiền!");
      setTimeout(() => navigate("/login"), 2000);
      return;
    }

    if (moneyVND < 2000) {
      setResult("❌ Số tiền thanh toán tối thiểu là 2,000 VNĐ");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/payment/create`, {
        method: "POST",
        body: JSON.stringify({
          amount: moneyVND,
          description: `Nạp ${selectedDiamonds} kim cương`
        })
      });

      // Xử lý 401
      if (res.status === 401) {
        setResult("❌ Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!");
        localStorage.clear();
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      // Xử lý lỗi khác
      if (!res.ok) {
        let errorMsg = "Không thể tạo thanh toán";
        try {
          const errorData = await res.json();
          errorMsg = errorData.error || errorMsg;
        } catch {
          // Response không có JSON body
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();
      
      console.log("✅ API Response:", data);

      if (!data.checkoutUrl) {
        throw new Error("API không trả về checkout URL");
      }

      // Mở trang thanh toán
      window.location.href = data.checkoutUrl;

      
      setResult(`🔄 Đang chuyển đến trang thanh toán ${formatVND(moneyVND)} VNĐ...`);
      setOrderCode(data.orderCode);

    } catch (error: any) {
      console.error("❌ Payment error:", error);
      setResult(`❌ Lỗi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (code: number) => {
    try {
      setLoading(true);
      const res = await fetchWithAuth(`${API_BASE_URL}/payment/check/${code}`);
      
      if (!res.ok) {
        let errorMsg = "Không thể kiểm tra trạng thái";
        try {
          const errorData = await res.json();
          errorMsg = errorData.error || errorMsg;
        } catch {}
        throw new Error(errorMsg);
      }

      const data = await res.json();
      
      if (data.status === "PAID") {
        setResult(`✅ Thanh toán thành công! Bạn đã nhận được ${data.diamondAmount || selectedDiamonds} kim cương. 💎`);
      } else if (data.status === "CANCELLED") {
        setResult("❌ Thanh toán đã bị hủy!");
      } else if (data.status === "EXPIRED") {
        setResult("⏰ Đơn hàng đã hết hạn thanh toán!");
      } else {
        setResult(`⏳ Trạng thái: ${data.status} - Số tiền: ${formatVND(data.amount || 0)} VNĐ`);
      }
    } catch (error: any) {
      setResult(`❌ Lỗi: ${error.message || "Không thể kiểm tra trạng thái"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-lg shadow-2xl p-8 border border-white/40 rounded-3xl">
      <div className="grid grid-cols-12 gap-10">
        {/* LEFT */}
        <div className="col-span-12 lg:col-span-6">
          <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">
            Nạp 💎 Kim Cương
          </h2>
          
          <p className="text-gray-600 mb-8">
            Chọn gói kim cương và thanh toán nhanh chóng qua PayOS
          </p>

          {/* Packages */}
          <div className="mt-6">
            <h3 className="font-semibold text-xl mb-6 text-gray-800">
              1. Chọn gói kim cương
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {AMOUNTS.map((item) => {
                const active = selectedDiamonds === item.diamonds;
                const priceVND = Math.round(item.diamonds * DIAMOND_RATE);

                return (
                  <button
                    key={item.diamonds}
                    onClick={() => setSelectedDiamonds(item.diamonds)}
                    className={`
                      relative h-40 rounded-2xl overflow-hidden
                      transition-all duration-300 transform
                      ${active
                        ? "ring-4 ring-blue-500 scale-[1.03] shadow-2xl"
                        : "hover:scale-[1.02] shadow-lg hover:shadow-xl"
                      }
                    `}
                    style={{
                      backgroundImage: `url(${anhnen})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <div
                      className={`absolute inset-0 transition-all duration-300 ${
                        active ? "bg-blue-600/40" : "bg-black/70 hover:bg-black/60"
                      }`}
                    />

                    <div className="relative z-10 h-full flex flex-col items-center justify-center text-white p-4">
                      <div className="text-3xl md:text-4xl font-extrabold drop-shadow-lg mb-1">
                        {item.label}
                      </div>
                      <div className="text-lg font-semibold text-blue-200">
                        {formatVND(priceVND)} VNĐ
                      </div>
                      
                      {active && (
                        <div className="mt-3 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
                          ✓ Đang chọn
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment detail */}
          <div className="mt-10">
            <h3 className="font-semibold text-xl mb-6 text-gray-800">
              2. Chi tiết thanh toán
            </h3>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-white p-6 rounded-2xl shadow-inner">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Số kim cương:</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {selectedDiamonds} 💎
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Thành tiền:</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatVND(moneyVND)} VNĐ
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-blue-100">
                  <p className="text-sm text-gray-600">
                    Tỷ giá: 1 kim cương = {DIAMOND_RATE.toLocaleString("vi-VN")} VNĐ
                  </p>
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading || moneyVND < 2000}
                className={`
                  w-full py-4 rounded-2xl text-lg font-bold text-white
                  transition-all duration-300 transform hover:scale-[1.02]
                  ${loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : moneyVND < 2000
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
                  }
                `}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý...
                  </span>
                ) : (
                  "💳 Thanh toán"
                )}
              </button>

              {result && (
                <div className={`
                  p-4 rounded-xl border transition-all duration-300
                  ${result.includes("✅") 
                    ? "bg-green-50 border-green-200 text-green-800" 
                    : result.includes("❌") 
                    ? "bg-red-50 border-red-200 text-red-800"
                    : "bg-yellow-50 border-yellow-200 text-yellow-800"
                  }
                `}>
                  <div className="flex items-start">
                    <div className="mr-3 text-xl">
                      {result.includes("✅") ? "✅" : 
                       result.includes("❌") ? "❌" : "⏳"}
                    </div>
                    <p className="text-sm md:text-base">{result}</p>
                  </div>
                  
                  {orderCode && (
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        Mã đơn hàng: <strong>{orderCode}</strong>
                      </span>
                      <button
                        onClick={() => checkPaymentStatus(orderCode)}
                        className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition"
                      >
                        🔄 Kiểm tra lại
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT - Hướng dẫn (giữ nguyên) */}
        <div className="col-span-12 lg:col-span-6">
          <div className="bg-gradient-to-b from-blue-50 to-white p-8 rounded-3xl shadow-inner h-full border border-blue-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              📝 Hướng dẫn thanh toán
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-4 flex-shrink-0 font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Đăng nhập tài khoản</h4>
                  <p className="text-gray-600 mt-1">Bạn cần đăng nhập để nạp kim cương</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-4 flex-shrink-0 font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Chọn gói kim cương</h4>
                  <p className="text-gray-600 mt-1">Chọn số lượng kim cương bạn muốn mua</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-4 flex-shrink-0 font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Thanh toán qua PayOS</h4>
                  <p className="text-gray-600 mt-1">Quét mã QR hoặc chọn phương thức thanh toán</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-4 flex-shrink-0 font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Nhận kim cương tự động</h4>
                  <p className="text-gray-600 mt-1">Kim cương sẽ cộng ngay vào tài khoản</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-white to-blue-50 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-blue-100">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-4 flex-shrink-0 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div className="flex-grow">
                    <div className="font-bold text-gray-900">Cần hỗ trợ?</div>
                    <div className="text-gray-600">Liên hệ hotline</div>
                    <div className="text-2xl font-bold text-blue-600 mt-1">0565 178 543</div>
                  </div>
                </div>
              </div>
                          <div className="overflow-x-auto mt-6">
                            <table className="w-full border border-gray-200 text-center align-middle text-[15px] font-light">
                              <thead>
                                <tr>
                                  <th className="bg-gray-100 px-3 py-2"></th>
              
                                  <th
                                    className="px-3 py-3 text-black"
                                    style={{ backgroundColor: "var(--color-vipnoibat)" }}
                                  >
                                    Tin thường
                                    <span className="block mx-auto mt-1 star star-5"></span>
                                  </th>
              
                                  <th
                                    className="px-3 py-3 text-blue-600 font-bold"
                                    style={{ backgroundColor: "var(--color-vipnoibat)" }}
                                  >
                                    Tin VIP
                                    <span className="block mx-auto mt-1 star star-5"></span>
                                  </th>
                                  <th
                                    className="px-3 py-3 text-red-500 font-bold"
                                    style={{ backgroundColor: "var(--color-vipnoibat)" }}
                                  >
                                    Tin VVIP
                                    <span className="block mx-auto mt-1 star star-5"></span>
                                  </th>
                                </tr>
                              </thead>
              
                              <tbody className="divide-y divide-gray-200">
                                <tr>
                                  <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                                    Giá
                                  </td>
                                  <td className="px-3 py-2 font-medium">1 💎</td>
                                  <td className="px-3 py-2 font-medium">5 💎</td>
                                  <td className="px-3 py-2 font-medium">10 💎</td>
                                </tr>
              
                                <tr>
                                  <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                                    Màu sắc
                                  </td>
                                  <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold">Màu mặc định</span></td>
                                  <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold">Màu mặc định</span></td>
                                  <td className="px-3 py-2 font-medium">
                                    <span className="mr-2 px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded animate-pulse">
                                      HOT
                                    </span>
                                    <span className="text-red-600 font-extrabold">
                                      Màu đỏ
                                    </span>
                                    
                                  </td>
                                </tr>
                                
                                <tr>
                                  <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                                    Tự động duyệt bài
                                  </td>
                                  <td className="px-3 py-2 text-center">
                                    <XCircleIcon className="w-5 h-5 text-red-500 mx-auto" />
                                  </td>
                                  <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                                  <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                                </tr>
                                <tr>
                                  <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                                    Hiện thị ưu tiên
                                  </td>
                                  <td className="px-3 py-2 text-center">
                                    <XCircleIcon className="w-5 h-5 text-red-500 mx-auto" />
                                  </td>
                                  <td className="px-3 py-2 font-medium"><XCircleIcon className="w-5 h-5 text-red-500 mx-auto" /></td>
                                  <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                                </tr>
                                <tr>
                                  <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                                    Tự động chuyển thành VIP sau 7 ngày
                                  </td>
                                  <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold"></span></td>
                                  <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold"></span></td>
                                  <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                                </tr> 
                              </tbody>
                            </table>
                          </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NapTien;