import React, { useState, useEffect } from 'react';
import { HeartIcon, MapPinIcon, CurrencyDollarIcon, UserIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext'; // Import AuthContext
import { useNavigate } from 'react-router-dom';
import { ArrowsPointingOutIcon } from '@heroicons/react/24/outline';

// Cập nhật interface dựa trên API response
interface FollowedPost {
  id: number;
  userId: number;
  postId: number;
  followedAt: string;
  post: {
    id: number;
    name: string;
    description: string;
    price: number;
    location: string;
    district: string;
    city: string;
    area: number;
    images: string | string[];
    createdAt: string;
    updatedAt: string;
    userId: number;
    user: null | {
      id: number;
      username?: string; // API có thể trả về username thay vì name
      phone: string;
    };
    status: string;
    roomStatus: string;
    specific: string;
    tags: string;
  };
}

const FollowPostPage: React.FC = () => {
  const { token, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [followedPosts, setFollowedPosts] = useState<FollowedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approvedPosts, setApprovedPosts] = useState<any[]>([]);

  useEffect(() => {
    // Kiểm tra đăng nhập
    if (!authLoading && !token) {
      navigate('/login', {
        state: { message: 'Vui lòng đăng nhập để xem bài đăng đã theo dõi' }
      });
      return;
    }

    if (token) {
      fetchFollowedPosts();
    }
  }, [token, authLoading, navigate]);

  const fetchFollowedPosts = async () => {
    try {
      setLoading(true);

      // Lấy userId từ JWT token hoặc gọi API để lấy user info
      const userId = await getUserIdFromToken();

      if (!userId) {
        setError('Không thể xác định người dùng');
        return;
      }

      const response = await axios.get<FollowedPost[]>(
        `https://phongtrosv.click/api/followpost/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log('API Response:', response.data);
      setFollowedPosts(response.data);
    } catch (err: any) {
      console.error('Fetch error:', err);

      if (err.response?.status === 401) {
        // Token hết hạn
        logout();
        navigate('/login', {
          state: { message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại' }
        });
        return;
      }

      setError('Không thể tải danh sách bài đăng đã theo dõi');
    } finally {
      setLoading(false);
    }
  };

  // Hàm lấy userId từ token
  const getUserIdFromToken = async (): Promise<number | null> => {
    try {
      if (!token) return null;

      // Phân tích JWT token để lấy userId
      // Token có dạng: header.payload.signature
      const payload = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payload));

      // Tìm userId trong payload (có thể là NameIdentifier hoặc id)
      const userId = decodedPayload.nameid ||
        decodedPayload.NameIdentifier ||
        decodedPayload.id;

      return parseInt(userId) || null;
    } catch (err) {
      console.error('Error parsing token:', err);
      return null;
    }
  };

  const handleUnfollow = async (postId: number) => {
    try {
      const userId = await getUserIdFromToken();
      if (!userId) {
        alert('Vui lòng đăng nhập lại');
        return;
      }

      await axios.delete(`https://phongtrosv.click/api/followpost/unfollow`, {
        params: { userId, postId },
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Cập nhật UI sau khi unfollow
      setFollowedPosts(prev => prev.filter(item => item.postId !== postId));

      // Hiển thị thông báo
      alert('Đã bỏ theo dõi bài đăng');
    } catch (err: any) {
      console.error('Lỗi khi bỏ theo dõi:', err);

      if (err.response?.status === 401) {
        logout();
        navigate('/login');
        return;
      }

      alert('Không thể bỏ theo dõi. Vui lòng thử lại!');
    }
  };
  useEffect(() => {
    axios
      .get<any[]>("https://phongtrosv.click/api/Post/approved")
      .then(res => setApprovedPosts(res.data))
      .catch(err => console.error(err));
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' VND';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  // Hàm parse images từ string JSON
  const parseImages = (images: string | string[]): string[] => {
    if (Array.isArray(images)) {
      return images;
    }

    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Error parsing images:', e);
      return [];
    }
  };
  const getMostPopularDistrict = () => {
    if (followedPosts.length === 0) return "N/A";

    const countMap: Record<string, number> = {};

    followedPosts.forEach(p => {
      const d = p.post.district;
      if (!d) return;
      countMap[d] = (countMap[d] || 0) + 1;
    });

    let maxDistrict = "N/A";
    let maxCount = 0;

    for (const d in countMap) {
      if (countMap[d] > maxCount) {
        maxCount = countMap[d];
        maxDistrict = d;
      }
    }

    return maxDistrict;
  };


  // Hàm lấy thông tin user an toàn
  const getUserInfo = (post: FollowedPost['post']) => {
    if (post.user) {
      return {
        name: post.user.username || 'Không có tên',
        phone: post.user.phone || 'Không có số điện thoại'
      };
    }


    // Fallback nếu user là null
    return {
      name: 'Người đăng ẩn danh',
      phone: 'Không có số điện thoại'
    };
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <h3 className="text-lg font-medium text-red-800 mb-2">Đã xảy ra lỗi</h3>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }
  const popularDistrict = getMostPopularDistrict();

  const suggestedPosts = approvedPosts
    .filter(
      p =>
        p.district === popularDistrict &&
        p.status === "Approved"
    )
    .slice(0, 4);



  //tinh gia tb
  const avgPrice =
    followedPosts.length > 0
      ? Math.round(
        followedPosts.reduce((sum, p) => sum + p.post.price, 0) /
        followedPosts.length
      )
      : 0;

  const minPrice = avgPrice - 1_000_000;
  const maxPrice = avgPrice + 1_000_000;
  const suggestedByPrice = approvedPosts
    .filter(
      p =>
        p.status === "Approved" &&
        p.price >= minPrice &&
        p.price <= maxPrice
    )
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header với thông tin user */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bài đăng đã theo dõi</h1>

            </div>
            <button
              onClick={() => navigate('/posts')}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Tìm thêm phòng trọ
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-full">
                <HeartIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Tổng số bài đã theo dõi</p>
                <p className="text-2xl font-bold text-gray-900">{followedPosts.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full">
                <MapPinIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Khu vực phổ biến</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getMostPopularDistrict()}
                </p>

              </div>
            </div>
          </div>


          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-full">
                <CurrencyDollarIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Giá trung bình</p>
                <p className="text-2xl font-bold text-gray-900">
                  {followedPosts.length > 0
                    ? formatPrice(Math.round(followedPosts.reduce((sum, p) => sum + p.post.price, 0) / followedPosts.length))
                    : '0 VND'
                  }
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-full">
                <ArrowsPointingOutIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Diện tích trung bình</p>
                <p className="text-2xl font-bold text-gray-900">
                  {followedPosts.length > 0
                    ? `${Math.round(followedPosts.reduce((sum, p) => sum + p.post.area, 0) / followedPosts.length)} m²`
                    : '0 m²'
                  }
                </p>

              </div>
            </div>
          </div>
        </div>

        {/* Posts Grid */}
        {followedPosts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <HeartIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có bài đăng nào được theo dõi</h3>
            <p className="text-gray-600 mb-6">
              Hãy tìm kiếm và theo dõi những phòng trọ ưng ý để không bỏ lỡ cơ hội!
            </p>
            <button
              onClick={() => navigate('/posts')}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Khám phá bài đăng
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {followedPosts.map((item) => {
              const images = parseImages(item.post.images);
              const userInfo = getUserInfo(item.post);

              return (
                <div key={item.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {/* Image Section */}
                  <div className="relative h-48 overflow-hidden">
                    {images.length > 0 ? (
                      <img
                        src={images[0]}
                        alt={item.post.name}
                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=No+Image';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400">Chưa có hình ảnh</span>
                      </div>
                    )}

                    {/* Unfollow Button */}
                    <button
                      onClick={() => handleUnfollow(item.postId)}
                      className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-md hover:bg-red-50 transition-colors duration-200"
                      title="Bỏ theo dõi"
                    >
                      <HeartIconSolid className="h-5 w-5 text-red-500" />
                    </button>

                    {/* Price Tag */}
                    <div className="absolute bottom-3 left-3">
                      <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                        {formatPrice(item.post.price)}
                      </span>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 truncate">
                        {item.post.name}
                      </h3>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                        {formatDate(item.followedAt)}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {item.post.description}
                    </p>

                    {/* Info Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="flex items-center text-sm text-gray-700">
                        <MapPinIcon className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                        <span className="truncate">{item.post.district || 'Chưa có quận'}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-700">

                        <span>{item.post.price} đ</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-700">

                        <span>{item.post.area} m²</span>
                      </div>
                    </div>

                    {/* Address */}
                    <div className="flex items-start text-sm text-gray-600 mb-4">
                      <MapPinIcon className="h-4 w-4 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-1">{item.post.specific || item.post.location}</span>
                    </div>

                    {/* User Info */}
                    <div className="border-t pt-4">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <UserIcon className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {userInfo.name}
                          </p>
                          <div className="flex items-center text-sm text-gray-500">
                            <PhoneIcon className="h-3 w-3 mr-1 flex-shrink-0" />
                            <span className="truncate">{userInfo.phone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 flex space-x-3">
                      <button
                        onClick={() => navigate(`/posts/${item.postId}`)}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                      >
                        Xem chi tiết
                      </button>
                      {userInfo.phone && userInfo.phone !== 'Không có số điện thoại' ? (
                        <a
                          href={`tel:${userInfo.phone}`}
                          className="flex-1 border border-green-600 text-green-600 py-2 px-4 rounded-md hover:bg-green-50 transition-colors duration-200 text-sm font-medium text-center"
                        >
                          Gọi ngay
                        </a>
                      ) : (
                        <button
                          disabled
                          className="flex-1 border border-gray-300 text-gray-400 py-2 px-4 rounded-md text-sm font-medium text-center cursor-not-allowed"
                        >
                          Không có số
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {followedPosts.length > 0 && (
          <div className="mt-8 flex justify-center">
            <nav className="flex items-center space-x-2">
              <button className="px-3 py-2 rounded-md bg-white border text-sm font-medium hover:bg-gray-50">
                ← Trước
              </button>
              <button className="px-3 py-2 rounded-md bg-blue-600 text-white text-sm font-medium">
                1
              </button>
              <button className="px-3 py-2 rounded-md bg-white border text-sm font-medium hover:bg-gray-50">
                2
              </button>
              <button className="px-3 py-2 rounded-md bg-white border text-sm font-medium hover:bg-gray-50">
                Sau →
              </button>
            </nav>
          </div>
        )}


        {popularDistrict !== "N/A" && suggestedPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Bạn đang cần tìm phòng ở <span className="font-semibold text-blue-600">{popularDistrict}</span> ?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {suggestedPosts.map(item => {
                const images = parseImages(item.images);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden cursor-pointer"
                    onClick={() => navigate(`/posts/${item.id}`)}
                  >
                    <div className="h-40 overflow-hidden">
                      {images.length > 0 ? (
                        <img
                          src={images[0]}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {item.name}
                      </h3>

                      <p className="text-sm text-gray-600 mt-1 truncate">
                        {item.specific || item.location}
                      </p>

                      <div className="mt-2 flex justify-between text-sm text-gray-700">
                        <span>{item.area} m²</span>
                        <span className="font-semibold text-blue-600">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {avgPrice > 0 && suggestedByPrice.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Đề xuất theo khoảng giá: <span className="font-semibold text-orange-600">{formatPrice(minPrice)} ~ {formatPrice(maxPrice)}</span>
            </h2>


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {suggestedByPrice.map(item => {
                const images = parseImages(item.images);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden cursor-pointer"
                    onClick={() => navigate(`/posts/${item.id}`)}
                  >
                    <div className="h-40 overflow-hidden">
                      {images.length > 0 ? (
                        <img
                          src={images[0]}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {item.name}
                      </h3>

                      <p className="text-sm text-gray-600 mt-1 truncate">
                        {item.specific || item.location}
                      </p>

                      <div className="mt-2 flex justify-between text-sm text-gray-700">
                        <span>{item.area} m²</span>
                        <span className="font-semibold text-blue-600">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}


      </div>
    </div>
  );
};

export default FollowPostPage;