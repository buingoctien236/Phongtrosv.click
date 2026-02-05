import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrashIcon,
  KeyIcon,
  EyeIcon,
  UserCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";


interface User {
  Id: number;
  Username: string;
  Email: string;
  Phone: string;
  Zalo?: string;
  Role: "Admin" | "User";
  Diamond: number;
}

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<"all" | "Admin" | "User">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // Lấy danh sách user
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://phongtrosv.click/api/User", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) throw new Error(`Lỗi fetch users: ${res.status}`);
      const data = await res.json();

      const normalized: User[] = data.map((u: any) => ({
        Id: u.id,
        Username: u.username,
        Email: u.email,
        Phone: u.phone,
        Zalo: u.zalo || "",
        Role: u.role,
        Diamond: u.diamond,
      }));

      setUsers(normalized);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi tải danh sách người dùng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Xóa user
  const deleteUser = async () => {
    if (!selectedUser) return;
    
    try {
      const res = await fetch(`https://phongtrosv.click/api/User/${selectedUser.Id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Không thể xóa người dùng");
      }

      // Cập nhật UI
      setUsers(users.filter(u => u.Id !== selectedUser.Id));
      setDeleteConfirmOpen(false);
      alert("Đã xóa người dùng thành công");
    } catch (err: any) {
      alert(err.message || "Lỗi khi xóa người dùng");
    }
  };

  // Đặt lại mật khẩu
  const resetPassword = async () => {
    if (!selectedUser) return;
    
    try {
      const res = await fetch(`https://phongtrosv.click/api/User/reset-password/${selectedUser.Id}`, {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Không thể đặt lại mật khẩu");
      }

      setResetConfirmOpen(false);
      alert("Đã đặt lại mật khẩu về 111111");
    } catch (err: any) {
      alert(err.message || "Lỗi khi đặt lại mật khẩu");
    }
  };

  // Lọc user
  const filteredUsers = users.filter(user => {
    const matchesFilter = filter === "all" || user.Role === filter;
    const matchesSearch = 
      user.Username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.Email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.Phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Mở dialog xác nhận xóa
  const openDeleteDialog = (user: User) => {
    if (user.Role === "Admin") {
      alert("Không thể xóa tài khoản Admin");
      return;
    }
    setSelectedUser(user);
    setDeleteConfirmOpen(true);
  };

  // Mở dialog xác nhận reset mật khẩu
  const openResetDialog = (user: User) => {
    if (user.Role === "Admin") {
      alert("Không thể reset mật khẩu Admin");
      return;
    }
    setSelectedUser(user);
    setResetConfirmOpen(true);
  };

  // Định dạng số diamond
  const formatDiamond = (diamond: number) => {
    return diamond.toLocaleString("vi-VN");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">
            Quản lý Người dùng
          </h1>
          <p className="text-gray-600 text-lg">
            Quản lý tất cả người dùng trong hệ thống
          </p>
        </div>

        {/* Thống kê */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng người dùng</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{users.length}</p>
              </div>
              <UserCircleIcon className="h-10 w-10 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Admin</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {users.filter(u => u.Role === "Admin").length}
                </p>
              </div>
              <ShieldCheckIcon className="h-10 w-10 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">User thường</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {users.filter(u => u.Role === "User").length}
                </p>
              </div>
              <UserCircleIcon className="h-10 w-10 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng Diamond</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {users.reduce((sum, user) => sum + user.Diamond, 0).toLocaleString("vi-VN")}
                </p>
              </div>
              <SparklesIcon className="h-10 w-10 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Bộ lọc và tìm kiếm */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* Tabs */}
              <div className="flex flex-wrap gap-2">
                {["all", "Admin", "User"].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab as any)}
                    className={`px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
                      filter === tab
                        ? "bg-blue-600 text-white"
                        : "text-gray-600 bg-gray-100 hover:bg-gray-200"
                    }`}
                  >
                    {{
                      all: "Tất cả",
                      Admin: "Admin",
                      User: "Người dùng",
                    }[tab]}
                  </button>
                ))}
              </div>

              {/* Tìm kiếm */}
              <div className="relative w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-80 px-4 py-2 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
                <div className="absolute left-3 top-2.5">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 text-lg">Đang tải danh sách người dùng...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Danh sách user */}
        {!loading && !error && filteredUsers.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header table */}
            <div className="grid grid-cols-12 gap-4 p-6 border-b border-gray-200 bg-gray-50 text-sm font-semibold text-gray-700">
              <div className="col-span-1">ID</div>
              <div className="col-span-3">Thông tin</div>
              <div className="col-span-2">Liên hệ</div>
              <div className="col-span-2">Vai trò</div>
              <div className="col-span-2">Diamond</div>
              <div className="col-span-2 text-right">Thao tác</div>
            </div>

            {/* User list */}
            <div className="divide-y divide-gray-100">
              {filteredUsers.map(user => (
                <div key={user.Id} className="grid grid-cols-12 gap-4 p-6 hover:bg-gray-50/50 transition-colors">
                  {/* ID */}
                  <div className="col-span-1 flex items-center">
                    <span className="text-gray-900 font-medium">#{user.Id}</span>
                  </div>

                  {/* Thông tin */}
                  <div className="col-span-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {user.Username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{user.Username}</h3>
                        <p className="text-sm text-gray-500">@{user.Username.toLowerCase()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Liên hệ */}
                  <div className="col-span-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <EnvelopeIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700 truncate">{user.Email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <PhoneIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">{user.Phone}</span>
                      </div>
                      {user.Zalo && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-blue-600 font-medium">Zalo:</span>
                          <span className="text-gray-700">{user.Zalo}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Vai trò */}
                  <div className="col-span-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      user.Role === "Admin" 
                        ? "bg-purple-100 text-purple-800" 
                        : "bg-green-100 text-green-800"
                    }`}>
                      {user.Role === "Admin" ? (
                        <>
                          <ShieldCheckIcon className="h-3.5 w-3.5 mr-1" />
                          Admin
                        </>
                      ) : (
                        <>
                          <UserCircleIcon className="h-3.5 w-3.5 mr-1" />
                          Người dùng
                        </>
                      )}
                    </span>
                  </div>

                  {/* Diamond */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <SparklesIcon className="h-5 w-5 text-yellow-500" />
                      <span className="font-bold text-gray-900">{formatDiamond(user.Diamond)}</span>
                    </div>
                  </div>

                  {/* Thao tác */}
                  <div className="col-span-2">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => navigate(`/profile/${user.Id}`)}
                        className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        title="Xem chi tiết"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </button>
                      
                      <button
                        onClick={() => openResetDialog(user)}
                        disabled={user.Role === "Admin"}
                        className={`p-2 rounded-lg transition-colors ${
                          user.Role === "Admin"
                            ? "text-gray-400 bg-gray-100 cursor-not-allowed"
                            : "text-amber-600 bg-amber-50 hover:bg-amber-100"
                        }`}
                        title="Đặt lại mật khẩu"
                      >
                        <KeyIcon className="h-5 w-5" />
                      </button>
                      
                      <button
                        onClick={() => openDeleteDialog(user)}
                        disabled={user.Role === "Admin"}
                        className={`p-2 rounded-lg transition-colors ${
                          user.Role === "Admin"
                            ? "text-gray-400 bg-gray-100 cursor-not-allowed"
                            : "text-red-600 bg-red-50 hover:bg-red-100"
                        }`}
                        title="Xóa người dùng"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !loading && !error && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Không tìm thấy người dùng</h3>
            <p className="text-gray-500">Không có người dùng nào phù hợp với tiêu chí tìm kiếm</p>
          </div>
        )}

        {/* Dialog xác nhận xóa */}
        {deleteConfirmOpen && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                  <TrashIcon className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Xác nhận xóa</h3>
                  <p className="text-sm text-gray-600">Hành động này không thể hoàn tác</p>
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 text-sm">
                  Bạn có chắc chắn muốn xóa người dùng <strong>{selectedUser.Username}</strong>?
                </p>
                <p className="text-red-700 text-xs mt-1">
                  Tất cả dữ liệu liên quan đến người dùng này sẽ bị xóa vĩnh viễn.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={deleteUser}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dialog xác nhận reset mật khẩu */}
        {resetConfirmOpen && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <KeyIcon className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Đặt lại mật khẩu</h3>
                  <p className="text-sm text-gray-600">Đặt lại mật khẩu về mặc định</p>
                </div>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-amber-800 text-sm">
                  Mật khẩu của <strong>{selectedUser.Username}</strong> sẽ được đặt lại về:
                </p>
                <div className="text-center my-3">
                  <span className="text-2xl font-bold text-gray-900 bg-gray-100 px-4 py-2 rounded-lg">
                    111111
                  </span>
                </div>
                <p className="text-amber-700 text-xs">
                  Người dùng sẽ cần đăng nhập lại với mật khẩu mới.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setResetConfirmOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={resetPassword}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  Đặt lại mật khẩu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;