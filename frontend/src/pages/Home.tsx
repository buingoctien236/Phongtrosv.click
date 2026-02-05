import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPinIcon, TruckIcon, CheckBadgeIcon } from "@heroicons/react/24/solid";
import anh1 from "./imgs/anh1.jpg";
import anh2 from "./imgs/anh2.jfif";
import anh3 from "./imgs/anh3.webp";
import anh4 from "./imgs/anh4.jpg";
import anh5 from "./imgs/anh5.jpeg";
import anh6 from "./imgs/anh6.webp";
import anh7 from "./imgs/anh7.jpg";
import anh8 from "./imgs/anh8.jfif";
import axios from "axios";
import NewsList from "../components/NewsList";

const Home: React.FC = () => {
  const featuredAreas = [
    { name: "Cầu Giấy", count: 1234, image: anh1 },
    { name: "Thanh Xuân", count: 987, image: anh2 },
    { name: "Hai Bà Trưng", count: 756, image: anh3 },
    { name: "Đống Đa", count: 543, image: anh4 },
  ];


  const [latestPosts, setLatestPosts] = useState<any[]>([]);

  useEffect(() => {
    axios
      .get<any[]>("https://phongtrosv.click/api/Post/approved")
      .then((res) => {
        const sorted = res.data
          
          .slice(0, 6);
        setLatestPosts(sorted);
      })
      .catch((err) => console.error("Lỗi không bắt được data:", err));
  }, []);


  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-500 via-blue-700 to-blue-800 text-white py-24 md:py-32 text-center">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Tìm kiếm <span className="text-yellow-300">phòng trọ</span> của bạn ngay
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed text-blue-100">
            Thấu hiểu nhu cầu của sinh viên, chúng tôi cung cấp nền tảng giúp bạn dễ dàng tìm kiếm và đăng phòng trọ phù hợp với mong muốn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/posts"
              className="btn-primary text-white px-8 py-4 rounded-lg font-semibold text-lg inline-flex items-center justify-center space-x-2 bg-yellow-500 hover:bg-yellow-600 transition-colors shadow-lg"
            >
              <MapPinIcon className="h-5 w-5" />
              <span>Khám phá ngay</span>
            </Link>
            <Link
              to="/create-post"
              className="bg-white text-blue-700 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center space-x-2 shadow-lg"
            >
              <TruckIcon className="h-5 w-5" />
              <span>Đăng phòng trọ</span>
            </Link>
          </div>
        </div>
      </section>
      {/*khu quan */}
      {/* Khu vực nổi bật */}
      <section className="py-20 px-4 bg-gray-50 text-gray-900 border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Khu vực nổi bật</h2>
            <p className="text-gray-600">Chọn khu vực bạn quan tâm</p>
          </div>

          {/* Khu vực nổi bật (4 ảnh, click → /posts?keyword=...) */}
          <div className="flex gap-6 justify-center items-center">
            {featuredAreas.map(area => (
              <Link key={area.name} to={`/posts?keyword=${encodeURIComponent(area.name).replace(/%20/g, '+')}`}
                className="w-64 h-40 rounded-xl overflow-hidden relative group shadow-md hover:shadow-lg transition-shadow">
                <img src={area.image} alt={area.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <h3 className="text-lg font-semibold text-white">{area.name}</h3>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>


      {/* khu vuc dai hoc */}
      <section className="py-20 px-4 bg-white text-gray-900 border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4 text-gray-900">
              Khu vực quanh các trường đại học
            </h2>
            <p className="text-lg text-gray-600">
              Khám phá các khu vực có nhiều phòng trọ gần các trường đại học
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Đại học Bách Khoa", key: "bách khoa", image: anh5 },
              { name: "Đại học Thương Mại", key: "thương mại", image: anh6 },
              { name: "Đại học Kinh tế Quốc dân", key: "kinh tế quốc dân", image: anh7 },
              { name: "Cao đẳng FPT", key: "fpt", image: anh8 },
            ].map((location) => (
              <Link
                key={location.key || location.name}
                to={`/posts?keyword=${encodeURIComponent(location.key)}`}

              >

                <div className="overflow-hidden rounded-xl cursor-pointer group hover:shadow-lg transition-shadow border border-gray-200">
                  <div className="relative h-32">
                    <img
                      src={location.image}
                      alt={location.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="text-center">
                        <h3 className="font-semibold text-lg text-white">{location.name}</h3>

                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* noi bat */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Phòng trọ nổi bật</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Những bài đăng mới nhất được cộng đồng quan tâm nhiều
            </p>
          </div>

          {latestPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/posts/${post.id}`}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group border border-gray-200"
                >
                  {/* Ảnh */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={
                        (() => {
                          if (!post.images) return "/default-room.jpg";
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

                  {/* Nội dung */}
                  <div className="p-4 space-y-2">
                    <h3
                      className={`text-lg transition-colors
    ${post.roomStatus === "VVIP"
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


                    <div className="flex flex-wrap items-center justify-between text-sm text-gray-600">
                      <span className="font-medium text-green-600">
                        {post.price ? `${post.price.toLocaleString()}₫/tháng` : "Thỏa thuận"}
                      </span>
                      {post.area && (
                        <span className="text-blue-600">Diện tích: {post.area} m²</span>
                      )}
                    </div>

                    <div className="flex items-center text-sm text-blue-700">
                      <MapPinIcon className="h-4 w-4 mr-1 text-red-600" />
                      <span className="truncate">{post.location}</span>
                    </div>

                    <p className="text-gray-700 text-sm line-clamp-2">
                      {post.description || "Không có mô tả"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckBadgeIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">Chưa có bài đăng nào được duyệt</p>
            </div>
          )}
        </div>
        <NewsList />

      </section>
    </div>
  );
};

export default Home;