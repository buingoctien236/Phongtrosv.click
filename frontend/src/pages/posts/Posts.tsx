import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import { useData } from "../../contexts/DataContext";
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  FunnelIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
const districtOptions = {
  hanoi: [
    { id: "hoankiem", name: "Hoàn Kiếm" },
    { id: "badinh", name: "Ba Đình" },
    { id: "tayho", name: "Tây Hồ" },
    { id: "longbien", name: "Long Biên" },
    { id: "dongda", name: "Đống Đa" },
    { id: "haibatrung", name: "Hai Bà Trưng" },
    { id: "hoangmai", name: "Hoàng Mai" },
    { id: "thanhxuan", name: "Thanh Xuân" },
    { id: "caugiay", name: "Cầu Giấy" },
    { id: "namtuliem", name: "Nam Từ Liêm" },
    { id: "bactuliem", name: "Bắc Từ Liêm" },
    { id: "hadong", name: "Hà Đông" },
  ],
  hochiminh: [
    { id: "quan1", name: "Quận 1" },
    { id: "quan3", name: "Quận 3" },
    { id: "quan4", name: "Quận 4" },
    { id: "quan5", name: "Quận 5" },
    { id: "quan6", name: "Quận 6" },
    { id: "quan7", name: "Quận 7" },
    { id: "quan8", name: "Quận 8" },
    { id: "quan10", name: "Quận 10" },
    { id: "quan11", name: "Quận 11" },
    { id: "quan12", name: "Quận 12" },
    { id: "binhthanh", name: "Bình Thạnh" },
    { id: "tanbinh", name: "Tân Bình" },
    { id: "tanphu", name: "Tân Phú" },
    { id: "govap", name: "Gò Vấp" },
    { id: "phunhuan", name: "Phú Nhuận" },
    { id: "binhtan", name: "Bình Tân" },
    { id: "thuduc", name: "TP. Thủ Đức" },
  ],
} as const;


const Posts: React.FC = () => {
  const { approvedPosts, fetchApprovedPosts, fetchFilteredPosts } = useData();
  const [posts, setPosts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<keyof typeof districtOptions | "">("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minAreaInput, setMinAreaInput] = useState("");
  const [maxAreaInput, setMaxAreaInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const POSTS_PER_PAGE = 9;

  const location = useLocation();


  useEffect(() => {
    fetchApprovedPosts().then(() => setPosts([...approvedPosts]));

  }, []);


  useEffect(() => {
    const qp = new URLSearchParams(location.search);
    const keyword = qp.get("keyword")?.trim();

    const doSearchOrLoad = async () => {
      if (!keyword) {
        setPosts([...approvedPosts]);
        return;
      }

      try {
        const res = await axios.get("https://phongtrosv.click/api/post/search", {
          params: { keyword },
        });

        // ép kiểu an toàn
        const data: any[] = Array.isArray(res.data) ? res.data : [];
        setPosts([...data]);
      } catch (err) {
        console.error("Search API failed", err);
        setPosts([...approvedPosts]);
      }
    };

    doSearchOrLoad();

  }, [location.search, approvedPosts]);
  useEffect(() => {
    setCurrentPage(1);
  }, [posts.length]);

  // SEARCH
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setPosts([...approvedPosts]);
      return;
    }
    try {
      const res = await axios.get(`https://phongtrosv.click/api/post/search?keyword=${encodeURIComponent(searchQuery.trim())}`);
      const data: any[] = Array.isArray(res.data) ? res.data : [];
      setPosts([...data]);
    } catch (err) {
      console.error("Search failed", err);
    }
  };

  const onKeyDownSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  // FILTER
  const applyFilters = async () => {
    try {
      const minPrice = minPriceInput ? Math.floor(parseFloat(minPriceInput) * 1_000_000) : undefined;
      const maxPrice = maxPriceInput ? Math.floor(parseFloat(maxPriceInput) * 1_000_000) : undefined;
      const minArea = minAreaInput ? Math.floor(parseFloat(minAreaInput)) : undefined;
      const maxArea = maxAreaInput ? Math.floor(parseFloat(maxAreaInput)) : undefined;

      const data = await fetchFilteredPosts({
        city: selectedCity || undefined,
        district: selectedDistrict || undefined,
        minPrice,
        maxPrice,
        minArea,
        maxArea,
      });

      setPosts([...data]);
      setShowFilters(false);
    } catch (err) {
      console.error("Apply filters failed", err);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCity("");
    setSelectedDistrict("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinAreaInput("");
    setMaxAreaInput("");
    setPosts([...approvedPosts]);
  };
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);

  const paginatedPosts = posts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-white py-8 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tìm phòng trọ</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Khám phá các phòng trọ, căn hộ và nhà cho thuê tại Hà Nội và TP.HCM
          </p>
        </div>

        {/* Search + Filter */}
        <div className="bg-gray-50 rounded-xl shadow-sm p-6 mb-8 flex flex-col lg:flex-row gap-4 items-center border border-gray-200">
          <div className="flex-1 relative w-full">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, mô tả hoặc địa chỉ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={onKeyDownSearch}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleSearch}
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium"
          >
            <MagnifyingGlassIcon className="h-5 w-5" />
            <span>Tìm kiếm</span>
          </button>

          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium"
          >
            <FunnelIcon className="h-5 w-5" />
            <span>Bộ lọc</span>
          </button>
        </div>

        {/* Filter sidebar */}
        {showFilters && (
          <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
            <div className="w-full sm:w-[400px] bg-white h-full shadow-xl overflow-y-auto p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Bộ lọc</h2>
                <button onClick={() => setShowFilters(false)} className="text-gray-600 hover:text-gray-900">
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              {/* City / District filters */}
              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2 text-gray-700">Thành phố</label>
                  <select
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCity(e.target.value as keyof typeof districtOptions);
                      setSelectedDistrict("");
                    }}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900"
                  >
                    <option value="">--Chọn thành phố--</option>
                    <option value="hanoi">Hà Nội</option>
                    <option value="hochiminh">TP.HCM</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2 text-gray-700">Quận/Huyện</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900"
                    disabled={!selectedCity}
                  >
                    <option value="">--Chọn quận/huyện--</option>
                    {selectedCity &&
                      districtOptions[selectedCity].map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Price / Area */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Giá (triệu VND)</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min (triệu)"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900"
                  />
                  <input
                    type="number"
                    placeholder="Max (triệu)"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900"
                  />
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Diện tích (m²)</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minAreaInput}
                    onChange={(e) => setMinAreaInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxAreaInput}
                    onChange={(e) => setMaxAreaInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900"
                  />
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button onClick={clearFilters} className="px-4 py-2 border border-red-500 text-red-600 rounded-lg">
                  Xóa lọc
                </button>
                <button onClick={applyFilters} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Áp dụng
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Posts grid */}
        <div className="mb-4 text-gray-600">
          Tìm thấy <span className="font-semibold text-gray-900">{posts.length}</span> phòng trọ
        </div>


        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedPosts.map((post) => (

              <Link
                key={post.id}
                to={`/posts/${post.id}`}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group border border-gray-200"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={
                      (() => {
                        if (!post.images) return "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg";
                        try {
                          const arr = JSON.parse(post.images);
                          return Array.isArray(arr) ? arr[0] : post.images.split(",")[0];
                        } catch {
                          return post.images.split(",")[0];
                        }
                      })()
                    }
                    alt={post.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                </div>
                <div className="p-4 space-y-2">
<h3
  className={`text-lg transition-colors
    ${
      post.roomStatus === "VVIP"
        ? "text-red-600 font-extrabold group-hover:text-red-700"
        : "text-blue-700 font-semibold group-hover:text-blue-800"
    }
  `}
>
  {post.roomStatus === "VVIP" && (
    <span className="mr-2 px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded animate-pulse">
      HOT
    </span>
  )}
  {post.name}
</h3>


                  <div className="flex flex-wrap items-center text-sm gap-3">
                    <span className="text-green-600 font-medium">{post.price ? `${post.price.toLocaleString()} VND/tháng` : "Giá thỏa thuận"}</span>
                    <span className="text-gray-600">{post.area ? `${post.area} m²` : ""}</span>
                    <div className="flex items-center text-blue-700">
                      <MapPinIcon className="h-4 w-4 mr-1 text-red-600" />
                      <span>{post.location}</span>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm line-clamp-2">{post.description}</p>
                </div>
              </Link>
            ))}
          </div>

        ) : (
          <div className="text-center py-16">
            <MapPinIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Không tìm thấy phòng trọ nào</h3>
            <p className="text-gray-600 mb-6">Hãy thử thay đổi điều kiện lọc hoặc tìm kiếm</p>
            <Link to="/create-post" className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              <span>Đăng phòng mới</span>
            </Link>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-2 rounded-lg border text-sm disabled:opacity-50"
            >
              Trước
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded-lg border text-sm ${currentPage === page
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-2 rounded-lg border text-sm disabled:opacity-50"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Posts;