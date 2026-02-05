import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckIcon,
  XMarkIcon,
  MapPinIcon,
  CalendarIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import { TrashIcon } from "@heroicons/react/24/solid";
interface Post {
  Id: number;
  Name: string;
  Location: string;
  Phone?: string;
  Description: string;
  Status: "Pending" | "Approved" | "Denied";
  UserId: number;
  UserName?: string;
  Role?: string;
  Email?: string;
  CreatedAt: string;
  Images: string;
  Tags?: string[];
  Price?: number;
  Area?: number;
  District?: string;
  Specific?: string;
}
type DateFilter = "all" | "7" | "30" | "70";
const AdminPosts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<"all" | "Approved" | "Pending" | "Denied">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [denyReasons, setDenyReasons] = useState<Record<number, string>>({});

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = "";
      switch (filter) {
        case "Pending": url = "https://phongtrosv.click/api/Post/pending"; break;
        case "Approved": url = "https://phongtrosv.click/api/Post/approved"; break;
        case "Denied": url = "https://phongtrosv.click/api/Post/denied"; break;
        default: url = "https://phongtrosv.click/api/Post/all"; break;
      }

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Lỗi fetch posts: ${res.status}`);
      const data = await res.json();

      const normalized: Post[] = data.map((p: any) => ({
        Id: p.id,
        Name: p.name,
        Location: p.location,
        Description: p.description || "",
        Status: p.status,
        UserId: p.userId,
        UserName: p.userName || "",
        Role: p.role || "",
        Email: p.email || "",
        Phone: p.phone || "",
        CreatedAt: p.createdAt,
        Images: p.images || "[]",
        Price: p.price,
        Area: p.area,
        District: p.district,
        Specific: p.specific,
        Tags: Array.isArray(p.tags) ? p.tags : [],
      }));

      setPosts(normalized);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi tải bài đăng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, [filter]);
const DENY_REASONS = [
  "Hình ảnh không hợp lệ",
  "Nội dung không hợp lệ",
  "Bài viết bị trùng lặp",
];

const updatePostStatus = async (
  id: number,
  status: "Approved" | "Denied" | "Pending"
) => {
  let url = "";
  switch (status) {
    case "Approved": url = `https://phongtrosv.click/api/Post/${id}/approve`; break;
    case "Denied": url = `https://phongtrosv.click/api/Post/${id}/deny`; break;
    case "Pending": url = `https://phongtrosv.click/api/Post/${id}/pending`; break;
  }

  const body =
    status === "Denied"
      ? JSON.stringify({ reason: denyReasons[id] })
      : null;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body,
  });

  if (!res.ok) return;

  setPosts(posts.map(p => (p.Id === id ? { ...p, Status: status } : p)));

  if (status === "Denied") {
    setDenyReasons(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }
};

  const handleApprove = (id: number) => updatePostStatus(id, "Approved");
  const handleReject = (id: number) => updatePostStatus(id, "Denied");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "text-green-700 bg-green-50 ring-1 ring-green-600/20";
      case "Pending": return "text-amber-700 bg-amber-50 ring-1 ring-amber-600/20";
      case "Denied": return "text-red-700 bg-red-50 ring-1 ring-red-600/20";
      default: return "text-gray-700 bg-gray-50 ring-1 ring-gray-600/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "Approved": return "Đã duyệt";
      case "Pending": return "Chờ duyệt";
      case "Denied": return "Bị từ chối";
      default: return "Không xác định";
    }
  };

  // Bộ lọc: Lọc các bài đã tạo CŨ HƠN X ngày (now - createdAt > X)
  const filterByDate = (posts: Post[]) => {
    if (dateFilter === "all") return posts;

    const daysThreshold = Number(dateFilter);
    const now = new Date();

    return posts.filter(p => {
      const createdAt = new Date(p.CreatedAt);
      const diffTime = now.getTime() - createdAt.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24); // Chuyển milliseconds sang ngày

      // Chỉ giữ lại các bài có tuổi > ngưỡng
      return diffDays > daysThreshold;
    });
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    });

  const getImage = (post: Post) => {
    try {
      const imgs = JSON.parse(post.Images || "[]");
      return imgs.length > 0 ? imgs[0] : "https://via.placeholder.com/400x300?text=No+Image";
    } catch {
      return "https://via.placeholder.com/400x300?text=No+Image";
    }
  };

  const deletePostAsAdmin = async (id: number) => {
    const ok = confirm("Admin chắc chắn muốn gỡ bài này?");
    if (!ok) return;

    try {
      const res = await fetch(
        `https://phongtrosv.click/api/Post/${id}/admin-delete`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Xóa thất bại");
      }

      setPosts(prev => prev.filter(p => p.Id !== id));
    } catch (err: any) {
      alert(err.message || "Lỗi khi gỡ bài");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">Quản lý bài đăng</h1>
          <p className="text-gray-600 text-lg">Duyệt và quản lý các bài đăng phòng trọ</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
          <div className="flex flex-wrap border-b border-gray-200">
            {["all", "Pending", "Approved", "Denied"].map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab as any)}
                className={`px-8 py-4 border-b-2 font-semibold text-base transition-all duration-200 ${filter === tab
                  ? "border-blue-600 text-blue-600 bg-blue-50/50"
                  : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
              >
                {{
                  all: "Tất cả",
                  Pending: "Chờ duyệt",
                  Approved: "Đã duyệt",
                  Denied: "Bị từ chối",
                }[tab]}
              </button>
            ))}
            <div className="flex gap-4 items-center ml-auto mr-4">
              <select
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value as DateFilter)}
                className="border rounded-lg px-3 py-2 text-sm"
              >
                <option value="all">Tất cả thời gian</option>
                <option value="7">Tạo trên 7 ngày</option>
                <option value="70">Tạo trên 30 ngày</option>
                <option value="70">Tạo trên 70 ngày</option>
              </select>
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-16">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 text-lg">Đang tải bài đăng...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center">
            {error}
          </div>
        )}

        {!loading && !error && posts.length > 0 ? (
          <div className="space-y-4">
            {filterByDate(posts)
              .sort((a, b) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime())
              .map(post => (
                <div key={post.Id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-300">
                  <div className="flex flex-col lg:flex-row lg:h-70">
                    <div className="lg:w-60 w-full h-36 lg:h-60 flex-shrink-0">
                      <img
                        src={getImage(post)}
                        alt={post.Name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 mb-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">{post.Name}</h3>

                            <div className="space-y-2">
                              <div className="flex flex-col gap-2 text-xs">
                                <div className="flex items-center text-blue-800 font-bold gap-2">
                                  <span>Người đăng:</span>
                                  <span className="text-gray-900">{post.UserName}</span>
                                  <span className="pl-3">UserID: </span>
                                  <span className="text-gray-900">{post.UserId}</span>
                                  <span className="pl-3">Email: </span>
                                  <span className="text-gray-900">{post.Email}</span>
                                  {post.Phone && (
                                    <span className="flex items-center gap-1 pl-3">
                                      <PhoneIcon className="h-4 w-4" />
                                      <span>Số điện thoại:</span>
                                      <span className="text-gray-900">{post.Phone}</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex text-gray-700 items-center gap-2">
                                  <span className="text-gray-900 font-bold mr-[17px]">Ngày tạo:</span>
                                  <CalendarIcon className="h-4 w-4 text-gray-900" />
                                  <span>{formatDate(post.CreatedAt)}</span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-gray-700">
                                  <span className="text-gray-900 font-bold mr-[20px]">Giá thuê:</span>
                                  {post.Price && (
                                    <span className="font-bold text-red-600 bg-gray-200 px-2 py-0.5 rounded">{post.Price.toLocaleString('vi-VN')} VNĐ/tháng</span>
                                  )}
                                  <span className="text-gray-900 font-bold pl-[20px]">Diện tích:</span>
                                  {post.Area && (
                                    <span className="bg-gray-200 font-bold text-red-600 px-2 py-0.5 rounded">{post.Area} m²</span>
                                  )}
                                </div>

                                {post.Tags && post.Tags.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mt-1">
                                    <span className="text-gray-900 font-bold pr-[13px]">Đặc điểm:</span>
                                    {post.Tags.map((tag, idx) => (
                                      <span key={idx} className="bg-blue-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-start gap-1 text-xs text-gray-600 line-clamp-1 mt-1">
                                <span className="text-gray-900 font-bold mr-[41px]">Vị trí:</span>
                                <MapPinIcon className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                                <span className="line-clamp-1">
                                  {post.Location}{post.District ? `, ${post.District}` : ""}{post.Specific ? `, ${post.Specific}` : ""}
                                </span>
                              </div>

                              <p className="text-gray-600 text-xs mt-1">{post.Description}</p>
                            </div>
                          </div>

                          <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${getStatusColor(post.Status)}`}>
                            {getStatusText(post.Status)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => navigate(`/posts/${post.Id}`)}
                          className="px-3 py-1.5 text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 text-xs font-medium transition-all duration-200"
                        >
                          Xem chi tiết
                        </button>
                        <button>
                       {post.Phone && (
  <a
    href={`tel:${post.Phone}`}
    rel="nofollow"
    className="px-3 py-1.5 inline-flex items-center text-xs font-medium 
               bg-green-600 text-white rounded-lg 
               hover:bg-green-700 transition-colors"
  >
    <PhoneIcon className="h-3.5 w-3.5 mr-1" />
    <span>{post.Phone}</span>
  </a>
)}

                        </button>
                        <button
                          onClick={() => deletePostAsAdmin(post.Id)}
                          className="px-3 py-1.5 bg-gradient-to-br from-red-500 to-red-400 text-white rounded-lg hover:from-red-600 hover:to-red-700 text-xs font-medium"
                        >
                          <TrashIcon className="h-3.5 w-3.5 inline-block mr-1" />
                          Gỡ bài
                        </button>

                        {post.Status === "Pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(post.Id)}
                              className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium transition-all duration-200"
                            >
                              <CheckIcon className="h-3.5 w-3.5 inline-block mr-1" />
                              Duyệt
                            </button>
                            <select
value={denyReasons[post.Id] || ""}
onChange={(e) =>
  setDenyReasons(prev => ({
    ...prev,
    [post.Id]: e.target.value
  }))
}
  className="px-3 py-1.5 text-xs border rounded-lg bg-white text-gray-700"
>
  <option value="">-- Chọn lý do từ chối --</option>
  {DENY_REASONS.map((r, i) => (
    <option key={i} value={r}>{r}</option>
  ))}
</select>

                           <button
  disabled={!denyReasons[post.Id]}
  onClick={() => handleReject(post.Id)}
  className={`px-3 py-1.5 text-xs font-medium rounded-lg
    ${!denyReasons[post.Id]
      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
      : "bg-red-600 text-white hover:bg-red-700"}`}
>

                              <XMarkIcon className="h-3.5 w-3.5 inline-block mr-1" />
                              Từ chối
                            </button>
                          </>
                        )}

                        {post.Status === "Approved" && (
                          <button
                            onClick={() => handleReject(post.Id)}
                            className="px-3 py-1.5 text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 text-xs font-medium transition-all duration-200"
                          >
                            <XMarkIcon className="h-3.5 w-3.5 inline-block mr-1" />
                            Thu hồi
                          </button>
                        )}

                        {post.Status === "Denied" && (
                          <button
                            onClick={() => handleApprove(post.Id)}
                            className="px-3 py-1.5 text-green-600 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 text-xs font-medium transition-all duration-200"
                          >
                            <CheckIcon className="h-3.5 w-3.5 inline-block mr-1" />
                            Phê duyệt
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : !loading && !error && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Không tìm thấy bài đăng nào</h3>
            <p className="text-gray-500">Chưa có bài đăng nào trong danh mục này</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPosts;