import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPinIcon,
  CalendarIcon,

  TrashIcon
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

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
  CreatedAt: string;
  Images: string;
  Tags?: string[];
  Price?: number;
  Area?: number;
  District?: string;
  Specific?: string;
  Views?: number;
  ZaloCheck?: number;
  PhoneCheck?: number;
}

export default function MyPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const confirmDeletePost = (id: number) => {
    toast.custom(
      (t) => (
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl shadow-gray-200/80 p-6 w-[420px] border border-gray-100 backdrop-blur-sm animate-fadeIn mt-[90px]">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-gradient-to-br from-red-100 to-rose-100 p-2.5 rounded-full shadow-md">
              <TrashIcon className="w-6 h-6 text-red-600" />
            </div>
            <h4 className="font-bold text-gray-900 text-xl">
              Xác nhận gỡ bài
            </h4>
          </div>

          <p className="text-gray-700 text-sm leading-relaxed border-l-4 border-red-300 pl-3 mb-5">
            Bạn có chắc chắn muốn gỡ bài đăng này không?
            Hành động này không thể hoàn tác.
          </p>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
            >
              Hủy
            </button>

            <button
              onClick={() => {
                toast.dismiss(t.id);
                deletePost(id);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white font-medium shadow-md"
            >
              Gỡ bài
            </button>
          </div>
        </div>
      ),
      { duration: Infinity, position: "top-right" }
    );
  };

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://phongtrosv.click/api/Post/mine", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Lỗi fetch posts");
      const data = await res.json();

      const normalized: Post[] = data.map((p: any) => ({
        Id: p.id,
        Name: p.name,
        Location: p.location || "",
        Description: p.description,
        Status: p.status,
        UserId: p.userId || 0,
        UserName: p.userName || "",
        Role: p.role || "",
        Phone: p.phone || "",
        CreatedAt: p.createdAt,

        Images: p.images || "[]",
        Price: p.price,
        Area: p.area,
        District: p.district,
        Specific: p.specific,
        Tags: Array.isArray(p.tags) ? p.tags : [],
        Views: p.views ?? 0,
        ZaloCheck: p.zaloCheck ?? 0,
        PhoneCheck: p.phoneCheck ?? 0
      }));

      setPosts(normalized);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi tải bài đăng.");
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id: number) => {


    try {
      const res = await fetch(`https://phongtrosv.click/api/Post/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Xóa thất bại");
      }

      // Cập nhật state xóa bài

      setPosts(prev => prev.filter(p => p.Id !== id));
      toast.custom(
        () => (
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl shadow-gray-200/80 p-6 w-[400px] border border-gray-100 backdrop-blur-sm animate-fadeIn mt-[90px]">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-2.5 rounded-full shadow-md">
                <svg
                  className="w-6 h-6 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 className="font-bold text-gray-900 text-xl">
                Gỡ bài thành công!
              </h4>
            </div>

            <p className="text-gray-700 text-sm leading-relaxed border-l-4 border-emerald-300 pl-3">
              Chúng tôi rất tự hào khi đã giúp bạn và khách hàng tìm được nhau.
              Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!
            </p>
          </div>
        ),
        {
          duration: 4000,
          position: "top-right",
        }
      );


    } catch (err: any) {
      console.error(err);
      alert(err.message || "Đã xảy ra lỗi khi xóa bài đăng");
    }
  };

  useEffect(() => { fetchPosts(); }, []);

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

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    });

  const getImage = (post: Post) => {
    try {
      const imgs = JSON.parse(post.Images || "[]");
      return imgs.length > 0 ? imgs[0] : "/imgs/default.png"; // ảnh default local
    } catch {
      return "/imgs/default.png";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <div className="flex items-center justify-between mb-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-6">Bài đăng của tôi</h1>
          <div className="text-red-800 font-bold text-sm">


            {/* Thống kê */}
            <button
              onClick={() => navigate("/mypoststats")}
              className="group relative inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 hover:shadow-lg hover:shadow-red-200 hover:-translate-y-0.5 active:translate-y-0 overflow-hidden"
            >

              <span className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>

              
              <svg
                className="relative z-10 w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>


              <span className="relative z-10 font-medium">Thống kê bài đăng</span>


              <svg
                className="relative z-10 w-4 h-4 opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all duration-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
            {/* Thống kê */}
          </div>
        </div>
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <strong>Lưu ý:</strong> Vui lòng gỡ bài đăng khi phòng đã tìm được chủ. Tránh gây hiểu lầm cho những người đang tìm phòng khác.
        </div>

        {loading && <p>Đang tải...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && posts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-500">Chưa có bài đăng nào</p>
          </div>
        )}

        <div className="space-y-4">
          {posts.map(post => (
            <div key={post.Id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col lg:flex-row lg:h-70">
                <div className="lg:w-60 w-full h-36 lg:h-60 flex-shrink-0">
                  <img src={getImage(post)} alt={post.Name} className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">{post.Name}</h3>

                        <div className="space-y-2">

                          <div className="flex flex-col gap-2 text-xs">




                            {/* {ngay tao} */}
                            <div className="flex text-gray-700 items-center gap-2">

                              <span className="text-gray-900 font-bold mr-[17px]" > Ngày tạo :</span>
                              <CalendarIcon className="h-4 w-4 text-gray-900 " />
                              <span> {formatDate(post.CreatedAt)}</span>

                            </div>




                            {/* Giá và Diện tích */}
                            <div className="flex flex-wrap items-center gap-2 text-gray-700">
                              <span className="text-gray-900 font-bold  mr-[20px]" > Giá thuê :</span>
                              {post.Price && (

                                <span className="font-bold text-red-600 bg-gray-200 px-2 py-0.5 rounded" >{post.Price.toLocaleString('vi-VN')} VNĐ/tháng</span>
                              )}
                              <span className="text-gray-900 font-bold pl-[20px]" > Diện tích:</span>
                              {post.Area && (
                                <span className="bg-gray-200 font-bold text-red-600 px-2 py-0.5 rounded">{post.Area} m²</span>
                              )}
                            </div>

                            {/* Tags */}
                            {post.Tags && post.Tags.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-1">
                                <span className="text-gray-900 font-bold pr-[13px]" > Đặc điểm :</span>
                                {post.Tags.map((tag, idx) => (
                                  <span key={idx} className="bg-blue-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium ">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>


                          {/* Location */}
                          <div className="flex items-start gap-1 text-xs text-gray-600 line-clamp-1 mt-1">

                            <span className="text-gray-900 font-bold  mr-[41px]" > Vị trí :</span>
                            <MapPinIcon className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                            <span className="line-clamp-1">

                              {post.Location}{post.District ? `, ${post.District}` : ""}{post.Specific ? `, ${post.Specific}` : ""}
                            </span>
                          </div>
                          {/* Description */}

                          <p className="text-gray-600 text-xs mt-1"> {post.Description}</p>

                        </div>
                      </div>

                      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${getStatusColor(post.Status)}`}>
                        {getStatusText(post.Status)}
                      </span>
                    </div>
                  </div>
                  <div className="mr-auto">


                  </div>



                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => navigate(`/posts/${post.Id}`)}
                      className="px-3 py-1.5 text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 text-xs font-medium"
                    >
                      Xem chi tiết
                    </button>

                    <button
                      onClick={() => confirmDeletePost(post.Id)}
                      className="px-3 py-1.5 bg-gradient-to-br from-red-500 to-red-400 text-white rounded-lg hover:from-red-600 hover:to-red-700 text-xs font-medium"
                    >
                      <TrashIcon className="h-3.5 w-3.5 inline-block mr-1" />
                      Gỡ bài
                    </button>

                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
