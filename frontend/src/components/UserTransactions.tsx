import React, { useEffect, useState } from "react";

interface Transaction {
  Id: number;
  OrderCode: number;
  Amount: number;
  DiamondAmount: number;
  Description: string;
  Status: "PENDING" | "PAID" | "CANCELLED" | "EXPIRED";
  CreatedAt: string;
  PaidAt?: string;
}

const PAGE_SIZE = 10;

const UserTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const token = localStorage.getItem("token");

  const fetchMyTransactions = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("https://phongtrosv.click/api/payment/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Không thể tải lịch sử giao dịch");
      }

      const data = await res.json();

      const normalized: Transaction[] = data.map((t: any) => ({
        Id: t.id,
        OrderCode: t.orderCode,
        Amount: t.amount,
        DiamondAmount: t.diamondAmount,
        Description: t.description,
        Status: t.status,
        CreatedAt: t.createdAt,
        PaidAt: t.paidAt,
      }));

      setTransactions(normalized);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTransactions();
  }, []);

  const formatCurrency = (amount: number) =>
    amount.toLocaleString("vi-VN") + " VNĐ";

  const formatDateTime = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    date.setHours(date.getHours() + 7);
    return date.toLocaleString("vi-VN");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "EXPIRED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const totalPages = Math.ceil(transactions.length / PAGE_SIZE);

  const paginated = transactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-r-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Lịch sử nạp tiền</h1>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {paginated.length > 0 ? (
          <div className="bg-white border rounded-lg overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                    Mã đơn
                  </th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                    Số tiền
                  </th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                    Kim cương
                  </th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                    Thời gian
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paginated.map((t) => (
                  <tr key={t.Id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-sm">
                      #{t.OrderCode}
                    </td>
                    <td className="px-6 py-4 text-green-600 font-medium">
                      {formatCurrency(t.Amount)}
                    </td>
                    <td className="px-6 py-4">
                      {t.DiamondAmount.toLocaleString()} 💎
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                          t.Status
                        )}`}
                      >
                        {t.Status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDateTime(t.CreatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 bg-white border rounded">
            Bạn chưa có giao dịch nào
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-3 py-1 text-sm">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserTransactions;
