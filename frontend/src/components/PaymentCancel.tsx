// // PaymentCancel.tsx
// import { useNavigate } from "react-router-dom";

// const PaymentCancel = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-4">
//       <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
//         <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
//           <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
//           </svg>
//         </div>
        
//         <h1 className="text-3xl font-bold text-gray-900 mb-4">
//           ❌ Thanh toán bị hủy
//         </h1>
        
//         <p className="text-gray-600 mb-6">
//           Bạn đã hủy bỏ giao dịch thanh toán. Kim cương chưa được cộng vào tài khoản.
//         </p>
        
//         <div className="space-y-4">
//           <button
//             onClick={() => navigate("/payment")}
//             className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-xl hover:from-red-700 hover:to-red-800 transition-all"
//           >
//             Thử lại thanh toán
//           </button>
          
//           <button
//             onClick={() => navigate("/")}
//             className="w-full py-3 bg-white border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all"
//           >
//             Quay về trang chủ
//           </button>
//         </div>
        
//         <div className="mt-8 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
//           <p className="text-sm text-yellow-800">
//             💡 <strong>Mẹo:</strong> Đảm bảo bạn không đóng trình duyệt trong quá trình thanh toán. 
//             Nếu có vấn đề, vui lòng liên hệ hỗ trợ.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentCancel;