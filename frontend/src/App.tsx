import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { DataProvider } from "./contexts/DataContext";
import Navbar from "./components/layout/Navbar";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ChangePassword from "./pages/auth/ChangePassword";
import Createpost from "./pages/posts/CreatePost";
import MyPost from "./pages/posts/MyPost";
import Posts from "./pages/posts/Posts"; //xem tat ca phong tro
import PostDetail from "./pages/posts/PostDetail";
import AdminPost from "./pages/admin/AdminPost";
import NewsManager from "./pages/admin/NewManager";
import ProtectedRoute from "./components/auth/ProtectedRoute";
// import ChatBot from "./components/chat/ChatBot";
import "./App.css";
import FollowPostPage from "./pages/posts/FollowPostPage";
import NewsListLarge from "./components/NewsListLarge";
import { Toaster } from "react-hot-toast";
import AdminPayments from "./pages/admin/AdminTransactions";

import NapTien from "./components/NapTien";
import Layout from "./components/layout/Layout";
// import PaymentSuccess from "./components/PaymentSuccess";
// import PaymentCancel from "./components/PaymentCancel";
import NewsDetail from "./components/NewDetail";
import UpdateProfile from "./components/UpdateProfile";
import AdminUsers from "./pages/admin/AdminUser";
import UserTransactionsView from "./components/UserTransactions";
import MyPostStats from "./pages/posts/PostStats";


function App() {
  return (
    <AuthProvider>
      <DataProvider>

        <Router>
          <Toaster position="top-center" reverseOrder={false} />
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="pt-16">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/newsmanager"
                  element={
                    <ProtectedRoute requiredRole="Admin">
                      <NewsManager />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin-users"
                  element={
                    <ProtectedRoute requiredRole="Admin">
                      <AdminUsers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin-payments"
                  element={
                    <ProtectedRoute requiredRole="Admin">
                      <AdminPayments />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/change-password"
                  element={
                    <ProtectedRoute>
                      <ChangePassword />
                    </ProtectedRoute>
                  }
                />
                                <Route
                  path="/my-transactions"
                  element={
                    <ProtectedRoute>
                      <UserTransactionsView />
                    </ProtectedRoute>
                  }
                />
                                                <Route
                  path="/mypoststats"
                  element={
                    <ProtectedRoute>
                      <MyPostStats />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/create-post"
                  element={
                    <ProtectedRoute>
                      <Createpost />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-posts"
                  element={
                    <ProtectedRoute>
                      <MyPost />
                    </ProtectedRoute>
                  }
                /><Route
  path="/update-profile"
  element={
    <ProtectedRoute>
      <UpdateProfile />
    </ProtectedRoute>
  }
/>
            
                <Route path="/posts" element={<Posts />} /> //xem tat ca phong tro
                <Route path="/news" element={<NewsListLarge />} />
                <Route path="/posts/:id" element={<PostDetail />} />
                <Route path="/news/:id" element={<NewsDetail />} />
                <Route path="/qrpay" element={<NapTien />} />
                <Route path="/payment" element={<NapTien />} />
                {/* <Route path="/success" element={<PaymentSuccess />} />
                <Route path="/cancel" element={<PaymentCancel />} /> */}
                "


                <Route path="/admin-post" element={<AdminPost />} />
                <Route path="/flpost" element={<FollowPostPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
{/* 
            <ChatBot /> */}
            <Layout />
          </div>

        </Router>
      </DataProvider>
    </AuthProvider>
    
  );
}

export default App;
