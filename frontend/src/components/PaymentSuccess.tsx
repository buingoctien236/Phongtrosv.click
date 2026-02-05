// // PaymentSuccess.tsx
// import { useEffect } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";

// const PaymentSuccess = () => {
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();
//   const orderCode = searchParams.get("orderCode");
//   const amount = searchParams.get("amount");

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       navigate("/");
//     }, 10000); // 10 giây

//     return () => clearTimeout(timer);
//   }, [navigate]);

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
//       <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
//         <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
//           <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
//           </svg>
//         </div>
        
//         <h1 className="text-3xl font-bold text-gray-900 mb-4">
//           ✅ Thanh toán thành công!
//         </h1>
        
//         <p className="text-gray-600 mb-6">
//           Cảm ơn bạn đã thanh toán. Kim cương đã được cộng vào tài khoản của bạn.
//         </p>
        
//         {orderCode && (
//           <div className="bg-gray-50 p-4 rounded-xl mb-6">
//             <p className="text-sm text-gray-500">Mã đơn hàng</p>
//             <p className="text-xl font-mono font-bold text-gray-800">{orderCode}</p>
//             {amount && (
//               <p className="text-green-600 font-bold mt-2">
//                 {parseInt(amount).toLocaleString("vi-VN")} VNĐ
//               </p>
//             )}
//           </div>
//         )}
        
//         <div className="space-y-4">
//           <button
//             onClick={() => navigate("/")}
//             className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all"
//           >
//             Quay về trang chủ
//           </button>
          
//           <button
//             onClick={() => navigate("/payment")}
//             className="w-full py-3 bg-white border-2 border-blue-500 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all"
//           >
//             Tiếp tục nạp thêm
//           </button>
//         </div>
        
//         <p className="text-gray-400 text-sm mt-6">
//           Bạn sẽ được chuyển về trang chủ sau 10 giây...
//         </p>
//       </div>
//     </div>
//   );
// };

// export default PaymentSuccess;