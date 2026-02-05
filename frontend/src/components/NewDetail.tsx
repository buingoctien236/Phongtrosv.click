import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, ChevronLeft } from 'lucide-react';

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
}

export default function NewsDetail() {
    const { id } = useParams<{ id: string }>();

    const [news, setNews] = useState<News | null>(null);
    const [relatedNews, setRelatedNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNewsDetail();
        fetchRelatedNews();
    }, [id]);

    const fetchNewsDetail = async () => {
        try {
            setLoading(true);
            const response = await fetch(`https://phongtrosv.click/api/news/${id}`);
            if (response.ok) {
                const data: News = await response.json();
                setNews(data);
            }
        } catch (error) {
            console.error('Lỗi khi lấy chi tiết tin tức:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRelatedNews = async () => {
        try {
            const response = await fetch('https://phongtrosv.click/api/news');
            if (response.ok) {
                const data: News[] = await response.json();

                const filtered = data
                    .filter(item => item.id !== Number(id))
                    .slice(0, 7);

                setRelatedNews(filtered);
            }
        } catch (error) {
            console.error('Lỗi khi lấy bài viết khác:', error);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!news) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-500">Không tìm thấy tin tức</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Back */}
            <a
                href="/news"
                className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
            >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Quay lại danh sách
            </a>

            <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 font-segoe">
                {/* LEFT: Nội dung bài viết (7 phần) */}
                <div className="lg:col-span-7 bg-white rounded-xl shadow-sm p-4">
                    {news.headerImg && (
                        <div className="mb-8 rounded-lg overflow-hidden">
                            <img
                                src={news.headerImg}
                                alt={news.title}
                                className="w-full max-h-[500px] object-cover"
                            />
                        </div>
                    )}

                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                        {news.title}
                    </h1>

                    <div className="flex items-center text-gray-500 mb-6">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>{formatDate(news.createdAt)}</span>
                    </div>

                    {news.headerContent && (
                        <div className="mb-8 prose max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: news.headerContent }} />
                        </div>
                    )}

                    {news.mainImg && (
                        <div className="my-8">
                            <img
                                src={news.mainImg}
                                alt="Main content"
                                className="w-full rounded-lg"
                            />
                        </div>
                    )}

                    <div className="mb-8 prose max-w-none">
                        <div dangerouslySetInnerHTML={{ __html: news.mainContent }} />
                    </div>

                    {news.footerImg && (
                        <div className="my-8">
                            <img
                                src={news.footerImg}
                                alt="Footer"
                                className="w-full rounded-lg"
                            />
                        </div>
                    )}

                    {news.footerContent && (
                        <div className="mt-8 pt-6 border-t prose max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: news.footerContent }} />
                        </div>
                    )}
                </div>

                {/* RIGHT: Bài viết khác (3 phần) */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="text-lg font-semibold mb-4">
                            Bài viết khác
                        </h3>

                        <div className="space-y-4">
                            {relatedNews.map(item => (
                                <article
                                    key={item.id}
                                    className="flex gap-3 pb-4 border-b last:border-b-0"
                                >
                                    <div className="w-24 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                        {item.headerImg ? (
                                            <img
                                                src={item.headerImg}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                                                No image
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <a
                                            href={`/news/${item.id}`}
                                            className="text-sm font-semibold text-gray-800 hover:text-blue-600 line-clamp-2"
                                            title={item.title}
                                        >
                                            {item.title}
                                        </a>

                                        <div className="flex items-center text-xs text-gray-500 mt-1">
                                            <Calendar className="w-3 h-3 mr-1" />
                                            <span>{formatDate(item.createdAt)}</span>
                                        </div>
                                    </div>
                                </article>
                            ))}

                            {relatedNews.length === 0 && (
                                <p className="text-sm text-gray-500">
                                    Chưa có bài viết liên quan
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-gray-50 py-12 border-t">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-orange-50 rounded-xl shadow-sm p-6">

                        {/* LEFT IMAGE */}
                        <div className="flex justify-center">
                            <img
                                src="https://phongtro123.com/images/contact-us-pana-orange.svg"
                                alt="Hỗ trợ chủ nhà đăng tin"
                                loading="lazy"
                                className="max-h-[390px] object-contain"
                            />
                        </div>

                        {/* RIGHT CONTENT */}
                        <div className="text-center p-4">
                            <div className="text-2xl font-semibold mt-2">
                                Hỗ trợ chủ nhà đăng tin
                            </div>

                            <p className="mt-3 text-lg text-gray-600">
                                Nếu bạn cần hỗ trợ đăng tin, vui lòng liên hệ số điện thoại bên dưới:
                            </p>

                            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-6">
                                <a
                                    href="tel:0909316890"
                                    target="_blank"
                                    rel="nofollow"
                                    className="flex items-center justify-center px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium transition"
                                >
                                    📞 ĐT: 0342360382
                                </a>

                                <a
                                    href="https://zalo.me/0342360382"
                                    target="_blank"
                                    rel="nofollow"
                                    className="flex items-center justify-center px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="30" height="30" viewBox="0 0 48 48">
                                        <path fill="#2962ff" d="M15,36V6.827l-1.211-0.811C8.64,8.083,5,13.112,5,19v10c0,7.732,6.268,14,14,14h10	c4.722,0,8.883-2.348,11.417-5.931V36H15z"></path><path fill="#eee" d="M29,5H19c-1.845,0-3.601,0.366-5.214,1.014C10.453,9.25,8,14.528,8,19	c0,6.771,0.936,10.735,3.712,14.607c0.216,0.301,0.357,0.653,0.376,1.022c0.043,0.835-0.129,2.365-1.634,3.742	c-0.162,0.148-0.059,0.419,0.16,0.428c0.942,0.041,2.843-0.014,4.797-0.877c0.557-0.246,1.191-0.203,1.729,0.083	C20.453,39.764,24.333,40,28,40c4.676,0,9.339-1.04,12.417-2.916C42.038,34.799,43,32.014,43,29V19C43,11.268,36.732,5,29,5z"></path><path fill="#2962ff" d="M36.75,27C34.683,27,33,25.317,33,23.25s1.683-3.75,3.75-3.75s3.75,1.683,3.75,3.75	S38.817,27,36.75,27z M36.75,21c-1.24,0-2.25,1.01-2.25,2.25s1.01,2.25,2.25,2.25S39,24.49,39,23.25S37.99,21,36.75,21z"></path><path fill="#2962ff" d="M31.5,27h-1c-0.276,0-0.5-0.224-0.5-0.5V18h1.5V27z"></path><path fill="#2962ff" d="M27,19.75v0.519c-0.629-0.476-1.403-0.769-2.25-0.769c-2.067,0-3.75,1.683-3.75,3.75	S22.683,27,24.75,27c0.847,0,1.621-0.293,2.25-0.769V26.5c0,0.276,0.224,0.5,0.5,0.5h1v-7.25H27z M24.75,25.5	c-1.24,0-2.25-1.01-2.25-2.25S23.51,21,24.75,21S27,22.01,27,23.25S25.99,25.5,24.75,25.5z"></path><path fill="#2962ff" d="M21.25,18h-8v1.5h5.321L13,26h0.026c-0.163,0.211-0.276,0.463-0.276,0.75V27h7.5	c0.276,0,0.5-0.224,0.5-0.5v-1h-5.321L21,19h-0.026c0.163-0.211,0.276-0.463,0.276-0.75V18z"></path>
                                    </svg>0342360382
                                </a>
                            </div>


                        </div>

                    </div>
                </div>
            </div>

        </div>
    );
}
