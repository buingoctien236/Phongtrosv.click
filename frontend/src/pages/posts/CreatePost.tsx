import { useState, useEffect } from "react";
import axios from "axios";
import { Home, MapPin, DollarSign, Maximize2, FileText, Image, Tag, Gem, School, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";


import { universitiesdata } from "../posts/universities";

interface FormDataType {
  name: string;
  City: string;
  district: string;
  specific: string;
  location: string;
  price?: string;
  area?: string;
  description: string;
  nearUniversities?: string;
  tags: string[];
  files: File[];
  RoomStatus: string;
}

const districtsMap: Record<string, { id: string; name: string }[]> = {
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
};

const tagOptions = [
  "Đầy đủ nội thất",
  "Có gác",
  "Có kệ bếp",
  "Có máy lạnh",
  "Có máy giặt",
  "Có tủ lạnh",
  "Có thang máy",
  "Không chung chủ",
  "Giờ giấc tự do",
  "Có bảo vệ 24/24",
  "Có hầm để xe",
];




const CreatePost = () => {
  const navigate = useNavigate();
  const { diamond, updateDiamond, username } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uniSearch, setUniSearch] = useState("");
  const [showUniDropdown, setShowUniDropdown] = useState(false);


  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    City: "",
    district: "",
    specific: "",
    location: "",
    price: "",
    area: "",
    description: "",
    RoomStatus: "Standard",
    tags: [],
    files: [],
  });
  // thêm tên trường đại học gần đó
  const addUniversity = (name: string) => {
    setFormData(prev => ({
      ...prev,
      nearUniversities: prev.nearUniversities
        ? `${prev.nearUniversities}, ${name}`
        : name,
    }));
    setUniSearch("");
    setShowUniDropdown(false);
  };
  // university search lay data
  const filteredUniversities = universitiesdata.filter(u =>
    u.toLowerCase().includes(uniSearch.toLowerCase())
  );


  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [districtOptions, setDistrictOptions] = useState<{ id: string; name: string }[]>([]);

  // Kiểm tra đăng nhập
  useEffect(() => {
    if (!username) {
      navigate("/login");
    }
  }, [username, navigate]);
  // city district
  useEffect(() => {
    if (formData.City) {
      setDistrictOptions(districtsMap[formData.City] || []);
      setFormData(prev => ({ ...prev, district: "" }));
    } else {
      setDistrictOptions([]);
      setFormData(prev => ({ ...prev, district: "" }));
    }
  }, [formData.City]);

  useEffect(() => {
    const cityName = formData.City === "hanoi" ? "Hà Nội" : formData.City === "hochiminh" ? "Hồ Chí Minh" : "";
    const districtName = districtOptions.find(d => d.id === formData.district)?.name || "";
    const fullAddress = [formData.specific, districtName, cityName].filter(Boolean).join(", ");
    setFormData(prev => ({ ...prev, location: fullAddress }));
  }, [formData.specific, formData.district, formData.City, districtOptions]);





  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const fileArray = Array.from(files);
    setFormData(prev => ({ ...prev, files: fileArray }));
    setPreviewImages(fileArray.map(file => URL.createObjectURL(file)));
  };

  const handleTagChange = (tag: string) => {
    setFormData(prev => {
      if (prev.tags.includes(tag)) {
        return { ...prev, tags: prev.tags.filter(t => t !== tag) };
      } else {
        return { ...prev, tags: [...prev.tags, tag] };
      }
    });
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      // Kiểm tra diamond trước khi submit
      if (diamond < 1) {
        setSubmitError("Số dư không đủ. Bạn cần ít nhất 1 kim cương để đăng bài!");
        setIsSubmitting(false);
        return;
      }

      //gia thue hon 100k
      if (Number(formData.price) < 100000) {
        setSubmitError("Giá thuê tối thiểu là 100.000 VNĐ");
        return;
      }


      // gui len backend
      const data = new FormData();

      data.append("name", formData.name);
      data.append("City", formData.City);
      data.append("district", formData.district);
      data.append("specific", formData.specific);
      data.append("location", formData.location);
      data.append("NearUniversities", formData.nearUniversities || "");
      data.append("RoomStatus", formData.RoomStatus);

      if (formData.price) data.append("price", formData.price);
      if (formData.area) data.append("area", formData.area);

      data.append("description", formData.description);

      formData.tags.forEach(tag => data.append("tags", tag));

      formData.files.forEach(file => data.append("files", file));

      const token = localStorage.getItem("token");

      const res = await axios.post<{ message: string; postId: number; newDiamond: number }>(
        "https://phongtrosv.click/api/Post",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Cập nhật diamond mới từ response
      if (res.data.newDiamond !== undefined) {
        updateDiamond(res.data.newDiamond);
      }
      // show thong bao

      toast.custom((t) => (
        <div className="bg-yellow-50 rounded-2xl shadow-2xl shadow-gray-200/80 p-6 w-[600px] border border-gray-100 backdrop-blur-sm animate-fadeIn mt-[90px]">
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
            <div>
              <h4 className="font-bold text-gray-900 text-xl bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
                Đăng bài thành công!
              </h4>

            </div>
          </div>

          <div className="space-y-3 mb-6">
            <p className="text-gray-700 text-sm leading-relaxed pl-1 border-l-3 border-emerald-300 pl-3">
              Bài viết của bạn đã được tạo thành công và sẽ được công khai sau khi đội ngũ Admin kiểm duyệt.
            </p>
            <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
              <p className="text-amber-800 text-sm leading-relaxed flex items-start gap-2">
                <svg className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span>   Sau khi phòng trọ của bạn tìm được khách hàng , vui lòng vào mục  <span className="font-semibold">"Bài đăng của tôi"</span>  để gỡ bài đăng tránh làm phiền,gây hiểu lầm người khác..</span>
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gray-100 to-gray-50 hover:from-gray-200 hover:to-gray-100 font-medium text-gray-700 transition-all duration-200 hover:shadow-md border border-gray-200 hover:border-gray-300 active:scale-95"
            >
              Tiếp tục đăng bài
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                setTimeout(() => {
                  navigate("/");
                }, 1000);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-medium shadow-md shadow-blue-200 hover:shadow-lg hover:shadow-blue-300 transition-all duration-200 active:scale-95"
            >
              Về trang chủ
            </button>

          </div>

          {/* Progress bar */}
          <div className="h-1 bg-gradient-to-r from-emerald-400 via-green-400 to-emerald-400 rounded-full mt-4 animate-pulse"></div>
        </div>
      ), { duration: Infinity });




      // Reset form
      setFormData({
        name: "",
        City: "",
        district: "",
        specific: "",
        location: "",
        price: "",
        area: "",
        description: "",
        tags: [],
        nearUniversities: "",
        files: [],
        RoomStatus: "Standard",
      });
      setPreviewImages([]);


    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 402) {
        setSubmitError("Số dư kim cương không đủ để đăng bài!");
      } else if (err.response?.data?.message) {
        setSubmitError(err.response.data.message);
      } else {
        setSubmitError("Có lỗi xảy ra khi đăng bài. Vui lòng thử lại!");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (

    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-12 px-4">
      {/* Diamond Info Banner */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <Gem className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Số dư kim cương</h3>
                <p className="text-white/80 text-sm">Cần 1 kim cương để đăng 1 bài viết</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white flex items-center gap-2">
                <Gem className="w-5 h-5" />
                {diamond}
              </div>
              {diamond < 1 && (
                <p className="text-red-200 text-sm mt-1">⚠️ Số dư không đủ</p>
              )}
            </div>
          </div>
        </div>
      </div>


      {submitError && (
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{submitError}</p>
              </div>
            </div>
          </div>
        </div>
      )}



      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
              <Home className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Đăng phòng trọ</h2>
              <p className="text-blue-100 text-sm mt-1">Chia sẻ thông tin phòng trọ của bạn</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          <div className="space-y-6">
            <div className="flex flex-col">
              <label className="mb-2 font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                Tên bài đăng<span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="VD: Phòng trọ đầy đủ tiện nghi gần chợ..."
                className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
              />
            </div>


            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-800">Thông tin vị trí<span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span></h3>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="mb-2 font-medium text-gray-700">Thành phố<span className="relative group inline-block cursor-help text-red-500">
                    *
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                      Thông tin bắt buộc
                    </span>
                  </span></label>
                  <select
                    name="City"
                    value={formData.City}
                    onChange={handleChange}


                    className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white hover:border-gray-300">
                    <option value="">Chọn thành phố</option>
                    <option value="hanoi">Hà Nội</option>
                    <option value="hochiminh">Hồ Chí Minh</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className="mb-2 font-medium text-gray-700">Quận / Huyện<span className="relative group inline-block cursor-help text-red-500">
                    *
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                      Thông tin bắt buộc
                    </span>
                  </span></label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    disabled={!formData.City}
                    className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white hover:border-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed">
                    <option value="">Chọn quận</option>
                    {districtOptions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex flex-col mt-4">
                <label className="mb-2 font-medium text-gray-700">Cụ thể (số nhà, ngõ, đường...)<span className="text-red-500">*Không kèm quận và thành phố</span></label>
                <input
                  type="text"
                  name="specific"
                  value={formData.specific}
                  onChange={handleChange}
                  placeholder="VD: Số 123, Ngõ 45, Đường ABC"
                  className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                />
              </div>

              <div className="flex flex-col mt-4">
                <label className="mb-2 font-medium text-gray-700">Địa chỉ đầy đủ</label>
                <div className="relative">
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    readOnly
                    className="p-4 pr-12 w-full border-2 border-gray-200 rounded-xl bg-green-200 cursor-not-allowed text-gray-600"
                  />
                  <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className="mb-2 font-semibold text-gray-800 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  Giá thuê (VNĐ)<span className="relative group inline-block cursor-help text-red-500">
                    *
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                      Thông tin bắt buộc
                    </span>
                  </span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  name="price"

                  value={formData.price ? Number(formData.price).toLocaleString("en-US") : ""}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/,/g, "");

                    if (!/^\d*$/.test(raw)) return;

                    setFormData(prev => ({
                      ...prev,
                      price: raw
                    }));
                  }}
                  placeholder="VD: 100,000"
                  className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100"
                />

              </div>

              <div className="flex flex-col">
                <label className="mb-2 font-semibold text-gray-800 flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-orange-600" />
                  Diện tích (m²)<span className="relative group inline-block cursor-help text-red-500">
                    *
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                      Thông tin bắt buộc
                    </span>
                  </span>
                </label>
                <input
                  type="number"
                  min="5" // validate >5
                  name="area"
                  value={formData.area}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (Number(value) >= 0 || value === "") {
                      setFormData(prev => ({ ...prev, area: value }));
                    }
                  }}
                  placeholder="VD: 25"
                  className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100 transition-all duration-200 hover:border-gray-300"
                />

              </div>
            </div>

            <div className="flex flex-col">
              <label className="mb-2 font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                Mô tả chi tiết<span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Mô tả chi tiết về phòng trọ: tiện ích, vị trí, môi trường xung quanh..."
                className="p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 resize-none hover:border-gray-300"
              />
            </div>


            <div className="flex flex-col">
              <label className="mb-2 font-semibold text-gray-800 flex items-center gap-2">
                <School className="w-4 h-4 text-blue-600" />
                Các trường Đại học nổi bật xung quanh
              </label>

              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={uniSearch}
                  onChange={e => {
                    setUniSearch(e.target.value);
                    setShowUniDropdown(true);
                  }}
                  placeholder="Tìm trường đại học"
                  className="pl-9 p-3 w-full border-2 border-gray-200 rounded-xl focus:border-blue-500"
                />

                {showUniDropdown && uniSearch && (
                  <ul className="absolute z-20 mt-1 w-full bg-white border rounded-xl max-h-48 overflow-auto shadow-lg">
                    {filteredUniversities.length > 0 ? (
                      filteredUniversities.map(u => (
                        <li
                          key={u}
                          onClick={() => addUniversity(u)}
                          className="px-4 py-2 cursor-pointer hover:bg-blue-50 flex items-center gap-2"
                        >
                          <School className="w-4 h-4 text-blue-600" />
                          {u}
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-2 text-gray-400">
                        Không tìm thấy trường
                      </li>
                    )}
                  </ul>
                )}
              </div>

              {/* Textarea */}
              <textarea
                name="nearUniversities"
                value={formData.nearUniversities}
                onChange={handleChange}
                rows={3}
                className="mt-3 p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 resize-none"
                placeholder="Danh sách trường sẽ tự động thêm vào đây..."
              />
            </div>



            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-100">
              <label className="mb-4 font-semibold text-gray-800 flex items-center gap-2">
                <Tag className="w-5 h-5 text-green-600" />
                Tiện ích & Đặc điểm<span className="relative group inline-block cursor-help text-red-500">
                  *
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
                   hidden group-hover:block
                   whitespace-nowrap rounded-md bg-orange-400 px-2 py-1 
                   text-xs text-white shadow-lg">
                    Thông tin bắt buộc
                  </span>
                </span>
              </label>
              <div className="flex flex-wrap gap-3">
                {tagOptions.map(tag => (
                  <label
                    key={tag}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 font-medium
                      ${formData.tags.includes(tag)
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-200 scale-105"
                        : "bg-white text-gray-700 border-2 border-gray-200 hover:border-green-300 hover:shadow-md"}`}>
                    <input
                      type="checkbox"
                      checked={formData.tags.includes(tag)}
                      onChange={() => handleTagChange(tag)}

                      className="w-4 h-4 rounded accent-green-600"
                    />
                    <span className="text-sm">{tag}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-100">
              <label className="mb-4 font-semibold text-gray-800 flex items-center gap-2">
                <Image className="w-5 h-5 text-amber-600" />
                Hình ảnh phòng trọ
              </label>
              <div className="relative">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute opacity-0 w-full h-full cursor-pointer"
                />
                <button
                  type="button"
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 px-6 rounded-lg"
                >
                  Chọn file
                </button>
              </div>

              {previewImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 mt-4">
                  {previewImages.map((src, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={src}
                        alt={`preview ${idx + 1}`}
                        className="w-full h-28 object-cover rounded-xl border-2 border-white shadow-lg group-hover:shadow-xl transition-all duration-200 group-hover:scale-105"
                      />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                          Ảnh chính
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-xl transition-all duration-200"></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100">
            <label className="mb-4 font-semibold text-gray-800 flex items-center gap-2">
              <Gem className="w-5 h-5 text-purple-600" />
              Gói đăng tin
            </label>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                { key: "Standard", label: "Standard     1💎", desc: "Hiển thị cơ bản" },
                { key: "VIP", label: "VIP      5💎", desc: "Không cần duyệt bài" },
                { key: "VVIP", label: "VVIP    10💎", desc: "Nổi bật cao nhất" },
              ].map(pkg => (
                <label
                  key={pkg.key}
                  className={`cursor-pointer rounded-xl border-2 p-4 transition-all
          ${formData.RoomStatus === pkg.key
                      ? "border-purple-500 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105"
                      : "border-gray-200 bg-white hover:border-purple-300"}
        `}
                >
                  <input
                    type="radio"
                    name="RoomStatus"
                    value={pkg.key}
                    checked={formData.RoomStatus === pkg.key}
                    onChange={handleChange}
                  />


                  <div className="font-bold text-lg">{pkg.label}</div>
                  <div className={`text-sm mt-1 ${formData.RoomStatus === pkg.key ? "text-white/90" : "text-gray-600"}`}>
                    {pkg.desc}
                  </div>
                </label>
              ))}
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full border border-gray-200 text-center align-middle text-[15px] font-light">
                <thead>
                  <tr>
                    <th className="bg-gray-100 px-3 py-2"></th>

                    <th
                      className="px-3 py-3 text-black"
                      style={{ backgroundColor: "var(--color-vipnoibat)" }}
                    >
                      Tin thường
                      <span className="block mx-auto mt-1 star star-5"></span>
                    </th>

                    <th
                      className="px-3 py-3 text-blue-600 font-bold"
                      style={{ backgroundColor: "var(--color-vipnoibat)" }}
                    >
                      Tin VIP
                      <span className="block mx-auto mt-1 star star-5"></span>
                    </th>
                    <th
                      className="px-3 py-3 text-red-500 font-bold"
                      style={{ backgroundColor: "var(--color-vipnoibat)" }}
                    >
                      Tin VVIP
                      <span className="block mx-auto mt-1 star star-5"></span>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                      Giá
                    </td>
                    <td className="px-3 py-2 font-medium">1 💎</td>
                    <td className="px-3 py-2 font-medium">5 💎</td>
                    <td className="px-3 py-2 font-medium">10 💎</td>
                  </tr>

                  <tr>
                    <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                      Màu sắc
                    </td>
                    <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold">Màu mặc định</span></td>
                    <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold">Màu mặc định</span></td>
                    <td className="px-3 py-2 font-medium">
                      <span className="mr-2 px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded animate-pulse">
                        HOT
                      </span>
                      <span className="text-red-600 font-extrabold">
                        Màu đỏ
                      </span>

                    </td>
                  </tr>

                  <tr>
                    <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                      Tự động duyệt bài
                    </td>
                    <td className="px-3 py-2 text-center">
                      <XCircleIcon className="w-5 h-5 text-red-500 mx-auto" />
                    </td>
                    <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                    <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                      Hiện thị ưu tiên
                    </td>
                    <td className="px-3 py-2 text-center">
                      <XCircleIcon className="w-5 h-5 text-red-500 mx-auto" />
                    </td>
                    <td className="px-3 py-2 font-medium"><XCircleIcon className="w-5 h-5 text-red-500 mx-auto" /></td>
                    <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="bg-gray-100 text-left whitespace-nowrap px-3 py-2">
                      Tự động chuyển thành VIP sau 7 ngày
                    </td>
                    <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold"></span></td>
                    <td className="px-3 py-2 font-medium"><span className="text-blue-700 font-semibold"></span></td>
                    <td className="px-3 py-2 font-medium"><CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>





          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting || diamond < 1}
              className={`w-full font-bold py-4 rounded-xl transition-all duration-200 shadow-lg flex items-center justify-center gap-3 text-lg
                ${diamond < 1
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white hover:shadow-xl hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0'
                }`}>
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <Home className="w-5 h-5" />
                  <span>{diamond < 1 ? 'Số dư không đủ' : 'Đăng tin ngay'}</span>
                </>
              )}
            </button>

            {diamond < 1 && (
              <div className="mt-3 text-center">
                <a
                  href="/qrpay"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                >
                  <Gem className="w-4 h-4" />
                  Nạp kim cương ngay
                </a>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;