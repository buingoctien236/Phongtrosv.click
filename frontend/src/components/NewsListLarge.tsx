import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, Eye } from 'lucide-react';

interface News {
    id: number;
    title: string;
    headerImg?: string;
    headerContent?: string;
    mainImg?: string;
    mainContent: string;
    footerImg?: string;
    footerContent?: string;
    createdAt: string;
    category?: string;
    views?: number;
}

export default function NewsListLarge() {
    const [news, setNews] = useState<News[]>([]);
    const [filteredNews, setFilteredNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const itemsPerPage = 9;

    useEffect(() => {
        fetchNews();
    }, []);

    useEffect(() => {
        filterNews();
    }, [news, searchTerm, selectedCategory]);

    const fetchNews = async () => {
        try {
            setLoading(true);
            const response = await fetch('https://phongtrosv.click/api/news');
            if (response.ok) {
                const data = await response.json();
                setNews(data);
                setFilteredNews(data);
            }
        } catch (error) {
            console.error('Lỗi khi lấy tin tức:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterNews = () => {
        let filtered = [...news];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(item =>
                item.title.toLowerCase().includes(term) ||
                item.headerContent?.toLowerCase().includes(term) ||
                item.mainContent.toLowerCase().includes(term)
            );
        }

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(item => item.category === selectedCategory);
        }

        setFilteredNews(filtered);
        setCurrentPage(1);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentNews = filteredNews.slice(startIndex, endIndex);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-7xl mx-auto px-4 py-12">
                    <div className="flex justify-center items-center py-32">
                        <div className="text-center">
                            <div className="relative w-16 h-16 mx-auto mb-6">
                                <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-[#c20000] rounded-full border-t-transparent animate-spin"></div>
                            </div>
                            <p className="text-gray-600 font-medium">Đang tải tin tức...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="text-center mb-12 sm:mb-16">
                    <div className="inline-block px-4 py-1.5 bg-red-50 rounded-full mb-4">
                        <span className="text-[#c20000] text-sm font-semibold tracking-wide uppercase">
                            Tin tức bất động sản
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
                        Cập nhật thị trường mới nhất
                    </h1>

                    <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
                        Thông tin mới, đầy đủ, hấp dẫn về thị trường bất động sản Việt Nam thông qua
                        dữ liệu lớn về giá, giao dịch, nguồn cung - cầu và khảo sát thực tế.
                    </p>
                </div>

                <div className="space-y-6 mb-12">
                    {currentNews.map((item) => (
                        <article
                            key={item.id}
                            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
                        >
                            <div className="flex flex-col sm:flex-row gap-0 sm:gap-6">
                                <div className="relative w-full sm:w-80 h-56 sm:h-64 shrink-0 overflow-hidden">
                                    <Link to={`/news/${item.id}`} className="block w-full h-full">
                                        {item.headerImg ? (
                                            <img
                                                src={item.headerImg}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                                <svg
                                                    className="w-16 h-16 text-gray-400"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="1.5"
                                                        d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                                                    />
                                                </svg>
                                            </div>
                                        )}

                                        <div className="absolute top-4 left-4">
                                            <span className="inline-block px-3 py-1.5 bg-[#c20000] text-white text-xs font-bold rounded-lg shadow-lg uppercase tracking-wide">
                                                {item.category || "Tin tức"}
                                            </span>
                                        </div>
                                    </Link>
                                </div>

                                <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-4 mb-3 text-sm text-gray-500">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="w-4 h-4" />
                                                <span>{formatDate(item.createdAt)}</span>
                                            </div>
                                            {item.views && (
                                                <div className="flex items-center gap-1.5">
                                                    <Eye className="w-4 h-4" />
                                                    <span>{item.views.toLocaleString()} lượt xem</span>
                                                </div>
                                            )}
                                        </div>

                                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 leading-tight group-hover:text-[#c20000] transition-colors duration-300">
                                            <Link to={`/news/${item.id}`} className="line-clamp-2">
                                                {item.title}
                                            </Link>
                                        </h2>

                                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed line-clamp-3 mb-4">
                                            {item.headerContent || item.mainContent.substring(0, 200)}...
                                        </p>
                                    </div>

                                    <div>
                                        <Link
                                            to={`/news/${item.id}`}
                                            className="inline-flex items-center gap-2 text-[#c20000] font-semibold hover:gap-3 transition-all duration-300 group/link"
                                        >
                                            <span>Đọc tiếp</span>
                                            <ArrowRight className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-8 border-t border-gray-200">
                        <div className="text-sm text-gray-600 font-medium">
                            Hiển thị <span className="font-bold text-gray-900">{startIndex + 1}-{Math.min(endIndex, filteredNews.length)}</span> trên <span className="font-bold text-gray-900">{filteredNews.length}</span> bài viết
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2.5 rounded-xl border-2 border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#c20000] hover:bg-red-50 transition-all duration-300"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-2">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`min-w-[44px] h-11 rounded-xl font-semibold transition-all duration-300 ${
                                                currentPage === pageNum
                                                    ? 'bg-[#c20000] text-white shadow-lg shadow-red-200 scale-105'
                                                    : 'border-2 border-gray-200 text-gray-700 hover:border-[#c20000] hover:bg-red-50 hover:text-[#c20000]'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2.5 rounded-xl border-2 border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#c20000] hover:bg-red-50 transition-all duration-300"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}

                {filteredNews.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Không tìm thấy bài viết</h3>
                        <p className="text-gray-600 max-w-md mx-auto mb-8 leading-relaxed">
                            Không có bài viết nào phù hợp với tiêu chí tìm kiếm của bạn.
                            Hãy thử với từ khóa khác hoặc xem tất cả tin tức.
                        </p>
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedCategory('all');
                            }}
                            className="px-8 py-3.5 bg-[#c20000] text-white font-semibold rounded-xl hover:bg-[#a00000] hover:shadow-lg hover:shadow-red-200 transition-all duration-300 transform hover:scale-105"
                        >
                            Xem tất cả tin tức
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
