import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  MapPinIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PhoneIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkIconSolid } from "@heroicons/react/24/solid";
import { useAuth } from "../../contexts/AuthContext";

const API_URL = "https://phongtrosv.click";

interface Post {
  id: number;
  name: string;
  price?: number;
  area?: number;
  location: string;
  district?: string;
  specific?: string;
  images?: string;
  tags?: string;
  createdAt: string;
  description?: string;
  userName?: string;
  phone?: string;
  zalo?: string;
}

interface FollowPost {
  id: number;
  userId: number;
  postId: number;
  followedAt: string;
}

// Thêm interface cho response check follow
interface CheckFollowResponse {
  isFollowing: boolean;
}

// Thêm interface cho response follow
interface FollowResponse {
  message: string;
  data: FollowPost;
}

// Thêm interface cho response unfollow
interface UnfollowResponse {
  message: string;
}

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, logout } = useAuth(); // Chỉ lấy token và logout
  const [post, setPost] = useState<Post | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [currentImg, setCurrentImg] = useState(0);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [isHoverFollow, setIsHoverFollow] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingFollow, setCheckingFollow] = useState(false);

  // Hàm lấy userId từ token
  const getUserIdFromToken = (): number | null => {
    try {
      if (!token) return null;

      const payload = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payload));

      // Các tên claim có thể có trong token
      const userId = decodedPayload.nameid ||
        decodedPayload.NameIdentifier ||
        decodedPayload.id ||
        decodedPayload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

      const parsedId = parseInt(userId);
      return isNaN(parsedId) ? null : parsedId;
    } catch (err) {
      console.error('Error parsing token:', err);
      return null;
    }
  };


  useEffect(() => {
    if (token) {
      const idFromToken = getUserIdFromToken();
      if (idFromToken) {
        setUserId(idFromToken);
        setIsAuthenticated(true);
      }
    } else {

      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        const idFromToken = getUserIdFromToken();
        if (idFromToken) {
          setUserId(idFromToken);
          setIsAuthenticated(true);
        }
      }
    }
  }, [token]);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get<Post>(`${API_URL}/api/Post/${id}`);
        setPost(res.data);
        if (res.data.images) {
          try {
            const imgs: string[] = JSON.parse(res.data.images);
            setImages(imgs);
          } catch {
            setImages(res.data.images.split(",").map(i => i.trim()));
          }
        }
      } catch (err) {
        console.error("Fetch post failed:", err);
      }
    };
    fetchPost();
  }, [id]);

  // Kiểm tra trạng thái follow khi có userId và postId
  useEffect(() => {
    if (userId && id && token) {
      checkFollowStatus();
    }
  }, [userId, id, token]);

  const checkFollowStatus = async () => {
    if (!token || !userId || !id) return;

    try {
      setCheckingFollow(true);
      const response = await axios.get<CheckFollowResponse>(
        `${API_URL}/api/FollowPost/check`,
        {
          params: {
            postId: parseInt(id)
          },
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Sử dụng type đã định nghĩa
      setIsFollowing(response.data.isFollowing);
    } catch (err: any) {
      console.error("Error checking follow status:", err);
      // Nếu lỗi 401 (unauthorized), đặt là false
      if (err.response?.status === 401) {
        setIsFollowing(false);
      }
    } finally {
      setCheckingFollow(false);
    }
  };

  const handleZaloClick = async () => {
    try {
      if (post) {
        await axios.post(`${API_URL}/api/Post/${post.id}/zalo-click`);
      }
      if (post && post.zalo) {
        window.open(`https://zalo.me/${post.zalo}`, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.error("Zalo click error", err);
    }
  };

  const handlePhoneClick = async () => {
    try {
      if (post) {
        await axios.post(`${API_URL}/api/Post/${post.id}/phone-click`);
      }
      if (post && post.phone) {
        window.open(`tel:${post.phone}`, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.error("Phone click error", err);
    }
  };

  const handleFollow = async () => {
    // Kiểm tra đăng nhập
    if (!isAuthenticated || !token || !userId) {
      alert("Vui lòng đăng nhập để theo dõi bài viết!");
      navigate('/login', {
        state: {
          from: window.location.pathname,
          message: 'Vui lòng đăng nhập để theo dõi bài viết'
        }
      });
      return;
    }

    try {
      if (isFollowing) {
        // Bỏ theo dõi
        await axios.delete<UnfollowResponse>(
          `${API_URL}/api/FollowPost/unfollow`,
          {
            params: {
              postId: parseInt(id!)
            },
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        setIsFollowing(false);
        alert("Đã bỏ theo dõi bài viết!");
      } else {
        // Theo dõi - gửi chỉ postId, userId lấy từ token
        await axios.post<FollowResponse>(
          `${API_URL}/api/FollowPost/follow`,
          { postId: parseInt(id!) },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        setIsFollowing(true);
        alert("Đã theo dõi bài viết!");
      }
    } catch (err: any) {
      console.error("Error in follow/unfollow:", err);

      // Xử lý lỗi 401 (token hết hạn)
      if (err.response?.status === 401) {
        logout();
        alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!");
        navigate('/login');
        return;
      }

      // Hiển thị thông báo lỗi từ server
      const errorMessage = err.response?.data?.message ||
        err.response?.data?.Message ||
        "Có lỗi xảy ra khi thực hiện thao tác!";
      alert(errorMessage);
    }
  };

  if (!post)
    return <div className="text-center text-gray-700 mt-10">Đang tải...</div>;

  const nextImage = () => setCurrentImg((prev) => (prev + 1) % images.length);
  const prevImage = () =>
    setCurrentImg((prev) => (prev - 1 + images.length) % images.length);

  const tagsArray: string[] = post.tags
    ? (() => {
      try {
        return JSON.parse(post.tags);
      } catch {
        return [];
      }
    })()
    : [];

  // Generate Google Maps embed URL
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(post.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen bg-white text-gray-800 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-bold tracking-tight mb-4 text-gray-900">
          Chi tiết phòng trọ
        </h2>
        <Link to="/posts" className="text-blue-600 hover:text-blue-800 hover:underline">
          &larr; Quay lại
        </Link>

        {/* Carousel */}
        <div className="relative mt-6 bg-gray-100 rounded-xl overflow-hidden shadow-md">
          {images.length > 0 && (
            <img
              src={images[currentImg]}
              alt={post.name}
              className="w-[400px] h-[400px] object-cover mx-auto"
            />
          )}

          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute top-1/2 left-3 transform -translate-y-1/2 bg-white bg-opacity-80 p-2 rounded-full hover:bg-opacity-100 shadow-sm"
              >
                <ChevronLeftIcon className="h-6 w-6 text-gray-700" />
              </button>
              <button
                onClick={nextImage}
                className="absolute top-1/2 right-3 transform -translate-y-1/2 bg-white bg-opacity-80 p-2 rounded-full hover:bg-opacity-100 shadow-sm"
              >
                <ChevronRightIcon className="h-6 w-6 text-gray-700" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                onClick={() => setCurrentImg(i)}
                className={`w-24 h-20 object-cover rounded-md cursor-pointer border-2 ${currentImg === i
                  ? "border-blue-500"
                  : "border-gray-300"
                  }`}
              />
            ))}
          </div>
        )}

        {/* Thông tin bài */}
        <div className="mt-8 space-y-4">
          {/* Header với nút theo dõi */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{post.name}</h1>
              <p className="text-gray-600 text-sm mt-1">
                Đăng ngày {new Date(post.createdAt).toLocaleDateString("vi-VN")}
              </p>
            </div>

            <button
              onClick={handleFollow}
              onMouseEnter={() => setIsHoverFollow(true)}
              onMouseLeave={() => setIsHoverFollow(false)}
              disabled={checkingFollow}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 self-start min-w-[140px]
                ${checkingFollow
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300'
                  : isFollowing
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border border-orange-600 hover:from-orange-600 hover:to-red-600'
                    : 'bg-gradient-to-r from-white to-gray-50 text-gray-700 border-2 border-orange-500 hover:border-orange-600 hover:bg-orange-50'
                }`}
            >
              {checkingFollow ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500"></div>
                  <span>Đang kiểm tra...</span>
                </span>
              ) : isFollowing ? (
                <>
                  <BookmarkIconSolid className={`h-5 w-5 ${isHoverFollow ? 'animate-pulse' : ''}`} />
                  <span className="font-semibold">Đang theo dõi</span>
                </>
              ) : (
                <>
                  <BookmarkIcon className="h-5 w-5 text-orange-500" />
                  <span className="font-semibold text-orange-600">Theo dõi</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-gray-700">
            <span className="text-green-600 font-semibold">
              {post.price
                ? `${post.price.toLocaleString()} VND/tháng`
                : "Giá thỏa thuận"}
            </span>

            <span className="text-gray-700">Diện tích: {post.area} m²</span>
            <span className="flex items-center text-gray-700">
              <MapPinIcon className="h-4 w-4 mr-1" /> {post.location}
            </span>
          </div>

          {/* Mô tả */}
          <h2 className="text-xl font-bold tracking-tight mt-6 text-gray-900">
            Thông tin mô tả
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {post.description || "Không có mô tả"}
          </p>

          {/* Tags */}
          {tagsArray.length > 0 && (
            <>
              <h2 className="text-xl font-bold tracking-tight mt-6 text-gray-900">
                Nổi bật
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {tagsArray.map((tag, i) => (
                  <span
                    key={i}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}


          <h2 className="text-xl font-bold tracking-tight text-gray-900 mb-4">
            Vị trí trên bản đồ
          </h2>

          {/* Google Maps Embed */}
          <div className="mt-2">

            <div className="rounded-xl overflow-hidden w-full h-[400px] shadow-md border border-gray-200">
              <iframe
                src={googleMapsEmbedUrl}
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Bản đồ - ${post.location}`}
              />
            </div>


            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                <div className="flex items-start gap-2">
                  <MapPinIcon className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800 mb-1">Địa chỉ:</p>
                    <p className="text-gray-700 text-sm">{post.location}</p>
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(post.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                  </svg>
                  Mở Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* Thông tin liên hệ */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              Thông tin liên hệ
            </h2>

            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex flex-col gap-3">
                {post.userName && (
                  <div className="text-gray-700 flex items-center">
                    <span className="text-sm font-semibold min-w-[100px]">Người đăng:</span>
                    <span className="font-bold text-gray-900 ml-3">
                      {post.userName}
                    </span>
                  </div>
                )}

                <div className="flex items-center">
                  <span className="text-sm font-semibold min-w-[100px]">Số điện thoại:</span>
                  {post.phone && (
                    <button
                      onClick={handlePhoneClick}
                      className="ml-3 inline-flex items-center justify-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <PhoneIcon className="h-5 w-5 mr-2" />
                      <span>{post.phone}</span>
                    </button>
                  )}

                  {post.zalo && (
                    <button
                      onClick={handleZaloClick}
                      className="ml-3 inline-flex items-center justify-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="30" height="30" viewBox="0 0 48 48">
                        <path fill="#2962ff" d="M15,36V6.827l-1.211-0.811C8.64,8.083,5,13.112,5,19v10c0,7.732,6.268,14,14,14h10	c4.722,0,8.883-2.348,11.417-5.931V36H15z"></path><path fill="#eee" d="M29,5H19c-1.845,0-3.601,0.366-5.214,1.014C10.453,9.25,8,14.528,8,19	c0,6.771,0.936,10.735,3.712,14.607c0.216,0.301,0.357,0.653,0.376,1.022c0.043,0.835-0.129,2.365-1.634,3.742	c-0.162,0.148-0.059,0.419,0.16,0.428c0.942,0.041,2.843-0.014,4.797-0.877c0.557-0.246,1.191-0.203,1.729,0.083	C20.453,39.764,24.333,40,28,40c4.676,0,9.339-1.04,12.417-2.916C42.038,34.799,43,32.014,43,29V19C43,11.268,36.732,5,29,5z"></path><path fill="#2962ff" d="M36.75,27C34.683,27,33,25.317,33,23.25s1.683-3.75,3.75-3.75s3.75,1.683,3.75,3.75	S38.817,27,36.75,27z M36.75,21c-1.24,0-2.25,1.01-2.25,2.25s1.01,2.25,2.25,2.25S39,24.49,39,23.25S37.99,21,36.75,21z"></path><path fill="#2962ff" d="M31.5,27h-1c-0.276,0-0.5-0.224-0.5-0.5V18h1.5V27z"></path><path fill="#2962ff" d="M27,19.75v0.519c-0.629-0.476-1.403-0.769-2.25-0.769c-2.067,0-3.75,1.683-3.75,3.75	S22.683,27,24.75,27c0.847,0,1.621-0.293,2.25-0.769V26.5c0,0.276,0.224,0.5,0.5,0.5h1v-7.25H27z M24.75,25.5	c-1.24,0-2.25-1.01-2.25-2.25S23.51,21,24.75,21S27,22.01,27,23.25S25.99,25.5,24.75,25.5z"></path><path fill="#2962ff" d="M21.25,18h-8v1.5h5.321L13,26h0.026c-0.163,0.211-0.276,0.463-0.276,0.75V27h7.5	c0.276,0,0.5-0.224,0.5-0.5v-1h-5.321L21,19h-0.026c0.163-0.211,0.276-0.463,0.276-0.75V18z"></path>
                      </svg>
                      <span>{post.zalo}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PostDetail;