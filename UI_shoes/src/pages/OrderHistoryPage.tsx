import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { formatPrice } from "@/data/mockProducts";

const API_ORDER = "http://localhost:8888/api/orders";

const STATUS_MAP: Record<string, { label: string; color: string; dot: string }> = {
  pending:          { label: "Chờ xác nhận",        color: "text-amber-600 bg-amber-50",   dot: "bg-amber-400" },
  confirmed:        { label: "Đã xác nhận",          color: "text-blue-600 bg-blue-50",     dot: "bg-blue-400" },
  preparing:        { label: "Chuẩn bị hàng",        color: "text-indigo-600 bg-indigo-50", dot: "bg-indigo-400" },
  shipping:         { label: "Đang giao",             color: "text-purple-600 bg-purple-50", dot: "bg-purple-400" },
  delivered:        { label: "Đã giao",               color: "text-green-600 bg-green-50",   dot: "bg-green-500" },
  cancelled:        { label: "Đã huỷ",               color: "text-red-500 bg-red-50",        dot: "bg-red-400" },
  cancel_requested: { label: "Đang xem xét huỷ",    color: "text-orange-600 bg-orange-50", dot: "bg-orange-400" },
};

const TABS = [
  { key: "all",              label: "Tất cả" },
  { key: "pending",          label: "Chờ xác nhận" },
  { key: "confirmed",        label: "Đã xác nhận" },
  { key: "preparing",        label: "Chuẩn bị" },
  { key: "shipping",         label: "Đang giao" },
  { key: "delivered",        label: "Đã giao" },
  { key: "cancel_requested", label: "Yêu cầu huỷ" },
  { key: "cancelled",        label: "Đã huỷ" },
];

export default function OrderHistoryPage() {
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);
  const [activeTab, setActiveTab] = useState("all");
  const [orders, setOrders]       = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [page, setPage]           = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadOrders = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "5" });
    if (activeTab !== "all") params.set("status", activeTab);
    fetch(`${API_ORDER}?${params}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        setOrders(data.orders || []);
        setTotalPages(data.pagination?.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { setPage(1); }, [activeTab]);
  useEffect(() => { loadOrders(); }, [isAuthenticated, activeTab, page]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="font-bold text-[#1C1B1B]">Vui lòng đăng nhập để xem đơn hàng</p>
          <Link to="/login" className="px-6 py-2.5 bg-[#B7102A] text-white font-bold rounded-full">Đăng nhập</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1000px] mx-auto w-full px-4 md:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-6">
          <Link to="/" className="hover:text-[#B7102A]">Trang chủ</Link>
          <span>/</span>
          <span className="text-[#1C1B1B] font-medium">Đơn hàng của tôi</span>
        </nav>

        <h1 className="text-2xl font-bold text-[#1C1B1B] mb-5">Đơn hàng của tôi</h1>

        {/* Filter tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#F0F0F0] mb-5 overflow-hidden">
          <div className="flex overflow-x-auto border-b border-[#F5F5F5]">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition ${
                  activeTab === t.key
                    ? "border-[#B7102A] text-[#B7102A]"
                    : "border-transparent text-[#6B7280] hover:text-[#1C1B1B]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
                <div className="h-4 bg-[#E5E7EB] rounded w-1/3 mb-3" />
                <div className="h-3 bg-[#E5E7EB] rounded w-1/2 mb-2" />
                <div className="h-3 bg-[#E5E7EB] rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <line x1="9" y1="12" x2="15" y2="12"/>
              <line x1="9" y1="16" x2="12" y2="16"/>
            </svg>
            <p className="text-lg font-bold text-[#1C1B1B]">Chưa có đơn hàng nào</p>
            <Link to="/san-pham" className="px-6 py-3 bg-[#1C1B1B] text-white font-bold text-sm rounded-xl hover:bg-[#B7102A] transition">
              Mua sắm ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const st = STATUS_MAP[order.orderStatus] ?? STATUS_MAP.pending;
              const firstImg = order.items?.[0]?.image;

              return (
                <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-[#F0F0F0] overflow-hidden hover:shadow-md transition">
                  {/* Header */}
                  <div className="flex items-center justify-between px-5 py-3 bg-[#F9F9F9] border-b border-[#F0F0F0]">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#1C1B1B] font-mono">{order.orderCode}</span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${st.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </div>
                    <span className="text-xs text-[#9CA3AF]">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-5">
                    <div className="flex gap-4">
                      {firstImg && (
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                          <img src={firstImg} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#1C1B1B]">
                          {order.items?.[0]?.name}
                          {order.items.length > 1 && (
                            <span className="text-[#9CA3AF] font-normal"> và {order.items.length - 1} sản phẩm khác</span>
                          )}
                        </p>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {order.shippingAddress.fullName} · {order.shippingAddress.phone}
                        </p>
                        <p className="text-xs text-[#9CA3AF] mt-0.5 truncate">
                          {order.shippingAddress.street}, {order.shippingAddress.district}
                        </p>
                        {/* Thông báo yêu cầu huỷ */}
                        {order.orderStatus === "cancel_requested" && (
                          <p className="text-xs text-orange-600 mt-1 font-medium">
                            ⏳ Yêu cầu huỷ đang chờ shop xử lý
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base font-bold text-[#B7102A]">{formatPrice(order.totalAmount)}</p>
                        <p className="text-xs text-[#9CA3AF]">COD</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-[#F5F5F5]">
                      <Link
                        to={`/don-hang/${order._id}`}
                        className="text-xs px-4 py-2 bg-[#1C1B1B] text-white rounded-lg hover:bg-[#B7102A] transition font-medium"
                      >
                        Xem chi tiết & Theo dõi
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="w-9 h-9 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F5F5F5] disabled:opacity-40">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-bold transition ${page === p ? "bg-[#B7102A] text-white" : "border border-[#E5E7EB] hover:bg-[#F5F5F5]"}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="w-9 h-9 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:bg-[#F5F5F5] disabled:opacity-40">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
