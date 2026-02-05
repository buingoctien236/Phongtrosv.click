import { useEffect, useState } from "react";
import {
    EyeIcon,
    PhoneIcon,
    ChatBubbleOvalLeftEllipsisIcon,
    ArrowTrendingUpIcon,
    CalendarDaysIcon,
    DocumentChartBarIcon,
    SparklesIcon,
    ArrowPathIcon,



} from "@heroicons/react/24/outline";

interface PostStat {
    Id: number;
    Name: string;
    Views: number;
    PhoneCheck: number;
    ZaloCheck: number;
    CreatedAt: string;
    Status?: string;
}

export default function MyPostStats() {
    const [posts, setPosts] = useState<PostStat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState("all");
    const [totalStats, setTotalStats] = useState({
        totalViews: 0,
        totalCalls: 0,
        totalZalo: 0,
        totalPosts: 0,
        engagementRate: 0,
    });

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchStats();
    }, [selectedPeriod]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);

            const res = await fetch("https://phongtrosv.click/api/Post/mine", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
            });

            if (!res.ok) throw new Error("Không thể tải thống kê");

            const data = await res.json();

            const mapped: PostStat[] = data.map((p: any) => ({
                Id: p.id,
                Name: p.name,
                Views: p.views ?? 0,
                PhoneCheck: p.phoneCheck ?? 0,
                ZaloCheck: p.zaloCheck ?? 0,
                CreatedAt: p.createdAt,
                Status: p.status || "ACTIVE",
            }));

            // Apply period filter
            const filteredPosts = filterByPeriod(mapped, selectedPeriod);
            setPosts(filteredPosts);

            // Calculate total stats
            const totalViews = filteredPosts.reduce((sum, p) => sum + p.Views, 0);
            const totalCalls = filteredPosts.reduce((sum, p) => sum + p.PhoneCheck, 0);
            const totalZalo = filteredPosts.reduce((sum, p) => sum + p.ZaloCheck, 0);
            const totalPosts = filteredPosts.length;
            const engagementRate = totalPosts > 0
                ? ((totalCalls + totalZalo) / totalPosts).toFixed(1)
                : 0;

            setTotalStats({
                totalViews,
                totalCalls,
                totalZalo,
                totalPosts,
                engagementRate: Number(engagementRate),
            });
        } catch (err: any) {
            setError(err.message || "Lỗi tải dữ liệu");
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const filterByPeriod = (posts: PostStat[], period: string) => {
        if (period === "all") return posts;

        const now = new Date();
        const daysAgo = period === "7d" ? 7 : period === "30d" ? 30 : 90;
        const cutoffDate = new Date(now.setDate(now.getDate() - daysAgo));

        return posts.filter(p => new Date(p.CreatedAt) >= cutoffDate);
    };

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: '2-digit'
        });

    const getStatusColor = (status?: string) => {
        switch (status?.toLowerCase()) {
            case "approved": return "bg-green-100 text-green-800";
            case "pending": return "bg-yellow-100 text-yellow-800";
            case "rejected": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        <DocumentChartBarIcon className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-blue-600" />
                    </div>
                    <p className="mt-6 text-gray-700 font-medium">Đang tải thống kê...</p>
                    <p className="text-sm text-gray-500 mt-2">Vui lòng đợi trong giây lát</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">

                    <h3 className="text-xl font-bold text-gray-900 mb-3">Đã xảy ra lỗi</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={fetchStats}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        <ArrowPathIcon className="w-4 h-4" />
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                                <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                                    <DocumentChartBarIcon className="w-7 h-7 text-white" />
                                </div>
                                Thống kê bài viết của tôi
                            </h1>
                            <p className="text-gray-600 mt-2">
                                Theo dõi hiệu suất và tương tác của các bài đăng phòng trọ
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Period Filter */}
                            <div className="bg-white rounded-xl border border-gray-300 p-1">
                                <div className="flex gap-1">
                                    {["7d", "30d", "90d", "all"].map((period) => (
                                        <button
                                            key={period}
                                            onClick={() => setSelectedPeriod(period)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedPeriod === period
                                                    ? "bg-blue-600 text-white"
                                                    : "text-gray-600 hover:bg-gray-100"
                                                }`}
                                        >
                                            {period === "7d" ? "7 ngày" :
                                                period === "30d" ? "30 ngày" :
                                                    period === "90d" ? "90 ngày" : "Tất cả"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={fetchStats}
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                            >
                                <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                Làm mới
                            </button>
                        </div>
                    </div>

                    {/* Total Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <StatCard
                            title="Tổng bài đăng"
                            value={totalStats.totalPosts}
                            icon={<DocumentChartBarIcon className="w-6 h-6" />}
                            color="from-blue-500 to-blue-600"
                            trend={null}
                        />
                        <StatCard
                            title="Tổng lượt xem"
                            value={totalStats.totalViews}
                            icon={<EyeIcon className="w-6 h-6" />}
                            color="from-purple-500 to-purple-600"
                            trend={totalStats.totalViews > 0 ? "+" : null}
                        />
                        <StatCard
                            title="Tổng cuộc gọi"
                            value={totalStats.totalCalls}
                            icon={<PhoneIcon className="w-6 h-6" />}
                            color="from-green-500 to-green-600"
                            trend={totalStats.totalCalls > 0 ? "+" : null}
                        />
                        <StatCard
                            title="Tổng liên hệ Zalo"
                            value={totalStats.totalZalo}
                            icon={<ChatBubbleOvalLeftEllipsisIcon className="w-6 h-6" />}
                            color="from-emerald-500 to-emerald-600"
                            trend={totalStats.totalZalo > 0 ? "+" : null}
                        />

                    </div>
                </div>

                {/* Posts List */}
                {posts.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
                            <DocumentChartBarIcon className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-3">
                            {selectedPeriod !== "all" ? "Không có bài đăng nào trong khoảng thời gian này" : "Bạn chưa có bài đăng nào"}
                        </h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                            {selectedPeriod !== "all"
                                ? "Hãy thử chọn khoảng thời gian khác hoặc đăng bài mới"
                                : "Hãy bắt đầu đăng bài phòng trọ để theo dõi thống kê"}
                        </p>
                        {selectedPeriod !== "all" ? (
                            <button
                                onClick={() => setSelectedPeriod("all")}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                            >
                                Xem tất cả bài đăng
                            </button>
                        ) : (
                            <a
                                href="/dang-tin"
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-lg"
                            >
                                <SparklesIcon className="w-5 h-5" />
                                Đăng bài ngay
                            </a>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

                        <div className="divide-y divide-gray-200">
                            {posts.map((post) => {
                                const totalInteractions = post.PhoneCheck + post.ZaloCheck;


                                return (
                                    <div
                                        key={post.Id}
                                        className="p-6 transition-all duration-300 hover:bg-gray-50"
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                            {/* Left Column - Post Info */}
                                            <div className="flex-1">
                                                <div className="flex items-start gap-4">
                                                    <div className="flex-shrink-0">
                                                        <div className="p-3 bg-gradient-to-r from-blue-100 to-blue-50 rounded-xl border border-blue-200">
                                                            <DocumentChartBarIcon className="w-6 h-6 text-blue-600" />
                                                        </div>
                                                    </div>

                                                    <div className="flex-1">
                                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                                            <h3 className="font-bold text-gray-900 text-lg line-clamp-1 flex-1">
                                                                {post.Name}
                                                            </h3>
                                                            {post.Status && (
                                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(post.Status)}`}>
                                                                    {post.Status === "APPROVED" ? "Đã duyệt" :
                                                                        post.Status === "PENDING" ? "Đang chờ" :
                                                                            post.Status === "REJECTED" ? "Từ chối" : post.Status}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                                            <span className="flex items-center gap-1">
                                                                <CalendarDaysIcon className="w-4 h-4" />
                                                                Đăng ngày: {formatDate(post.CreatedAt)}
                                                            </span>
                                                        </div>
                                                                                                               
                                                {/* Performance Indicator */}
                                                {post.Views > 0 && (
                                                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <span className="text-gray-600">Hiệu suất:</span>

                                                            <span
                                                                className={`font-medium flex items-center gap-1 ${totalInteractions > 0 ? "text-green-600" : "text-gray-600"
                                                                    }`}
                                                            >
                                                                {totalInteractions > 0 ? (
                                                                    <>
                                                                        <ArrowTrendingUpIcon className="w-4 h-4" />
                                                                        Tốt
                                                                    </>
                                                                ) : (
                                                                    "Chưa có tương tác"
                                                                )}
                                                            </span>
                                                        </div>

                                                    </div>
                                                )}

                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Column - Stats */}
                                            <div className="lg:w-2/5">
                                                <div className="grid grid-cols-3 gap-4">
                                                    <StatItem
                                                        icon={<EyeIcon className="w-5 h-5" />}
                                                        value={post.Views}
                                                        label="Lượt xem"
                                                        color="text-blue-600"
                                                        bgColor="bg-blue-50"
                                                    />
                                                    <StatItem
                                                        icon={<PhoneIcon className="w-5 h-5" />}
                                                        value={post.PhoneCheck}
                                                        label="Cuộc gọi"
                                                        color="text-green-600"
                                                        bgColor="bg-green-50"
                                                    />
                                                    <StatItem
                                                        icon={<ChatBubbleOvalLeftEllipsisIcon className="w-5 h-5" />}
                                                        value={post.ZaloCheck}
                                                        label="Zalo"
                                                        color="text-emerald-600"
                                                        bgColor="bg-emerald-50"
                                                    />
                                                </div>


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
}


// tong bai
function StatCard({ title, value, icon, color }: any) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
                <div className={`p-2.5 bg-gradient-to-r ${color} rounded-lg`}>
                    <div className="text-white">{icon}</div>
                </div>
               
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
            <div className="text-sm text-gray-600">{title}</div>
        </div>
    );
}
// moi bai
function StatItem({ icon, value, label, color, bgColor }: any) {
    return (
        <div className="text-center">
            <div className={`inline-flex items-center justify-center w-12 h-12 ${bgColor} rounded-xl mb-2`}>
                <div className={color}>{icon}</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
        </div>
    );
}
