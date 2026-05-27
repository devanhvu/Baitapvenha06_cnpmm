import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatPrice } from "@/data/mockProducts";

const API_ADMIN = "http://localhost:8888/api/admin/orders";

const STATUS_CONFIG: Record<string, { text: string; color: string; dot: string }> = {
  pending:          { text: "Chờ xác nhận",        color: "text-amber-700 bg-amber-50",   dot: "bg-amber-400" },
  confirmed:        { text: "Đã xác nhận",          color: "text-blue-700 bg-blue-50",     dot: "bg-blue-400" },
  preparing:        { text: "Chuẩn bị hàng",        color: "text-indigo-700 bg-indigo-50", dot: "bg-indigo-400" },
  shipping:         { text: "Đang giao",             color: "text-purple-700 bg-purple-50", dot: "bg-purple-400" },
  delivered:        { text: "Đã giao",               color: "text-green-700 bg-green-50",   dot: "bg-green-500" },
  cancelled:        { text: "Đã huỷ",               color: "text-red-700 bg-red-50",        dot: "bg-red-400" },
  cancel_requested: { text: "Yêu cầu huỷ",          color: "text-orange-700 bg-orange-50", dot: "bg-orange-400" },
};

// Transition hợp lệ: trạng thái hiện tại → có thể chuyển sang
const VALID_NEXT: Record<string, string[]> = {
  pending:          ["confirmed", "cancelled"],
  confirmed:        ["preparing", "cancelled"],
  preparing:        ["shipping"],
  shipping:         ["delivered"],
  cancel_requested: ["cancelled"],
};

const NEXT_LABELS: Record<string, string> = {
  confirmed: "✅ Xác nhận đơn",
  preparing: "📦 Bắt đầu chuẩn bị",
  shipping:  "🚚 Giao cho shipper",
  delivered: "🎉 Xác nhận đã giao",
  cancelled: "🚫 Huỷ đơn",
};

const TABS = [
  { key: "all", label: "Tất cả" },
  { key: "pending", label: "Chờ xác nhận" },
  { key: "confirmed", label: "Đã xác nhận" },
  { key: "preparing", label: "Chuẩn bị hàng" },
  { key: "shipping", label: "Đang giao" },
  { key: "delivered", label: "Đã giao" },
  { key: "cancel_requested", label: "Yêu cầu huỷ 🔴" },
  { key: "cancelled", label: "Đã huỷ" },
];

export default function AdminOrdersPage() {
  const navigate  = useNavigate();
  const authState = useSelector((s: any) => s.auth);

  const [tab, setTab]         = useState("all");
  const [search, setSearch]   = useState("");
  const [orders, setOrders]   = useState<any[]>([]);
  const [stats, setStats]     = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Modal
  const [selectedOrder, setSelectedOrder]   = useState<any>(null);
  const [cancelModal, setCancelModal]       = useState(false);
  const [cancelNote, setCancelNote]         = useState("");
  const [cancelAction, setCancelAction]     = useState<"approve"|"reject">("approve");

  // Guard: chỉ admin
  useEffect(() => {
    if (!authState.isAuthenticated || authState.user?.role !== "admin") {
      navigate("/");
    }
  }, [authState]);

  // Load stats
  const loadStats = async () => {
    const res  = await fetch(`${API_ADMIN}/stats`, { credentials: "include" });
    const data = await res.json();
    if (res.ok) setStats(data.stats);
  };

  // Load orders
  const loadOrders = async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (tab !== "all") params.set("status", tab);
    if (search.trim()) params.set("search", search.trim());
    const res  = await fetch(`${API_ADMIN}?${params}`, { credentials: "include" });
    const data = await res.json();
    if (res.ok) {
      setOrders(data.orders);
      setTotalPages(data.pagination?.totalPages || 1);
    }
    setLoading(false);
  };

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { setPage(1); }, [tab, search]);
  useEffect(() => { loadOrders(); }, [tab, search, page]);

  // Cập nhật trạng thái
  const updateStatus = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    const res  = await fetch(`${API_ADMIN}/${orderId}/status`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) { await loadOrders(); await loadStats(); }
    setUpdatingId(null);
  };

  // Duyệt / Từ chối yêu cầu huỷ
  const handleCancelRequest = async () => {
    if (!selectedOrder) return;
    const res = await fetch(`${API_ADMIN}/${selectedOrder._id}/handle-cancel`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved: cancelAction === "approve", note: cancelNote }),
    });
    if (res.ok) {
      setCancelModal(false);
      setCancelNote("");
      setSelectedOrder(null);
      await loadOrders();
      await loadStats();
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5]">
      {/* Header Admin */}
      <header className="bg-[#1C1B1B] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-[#9CA3AF] hover:text-white transition">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold">Admin — Quản lý đơn hàng</h1>
        </div>
        <span className="text-xs bg-[#B7102A] px-3 py-1 rounded-full font-bold">ADMIN</span>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div
              key={key}
              onClick={() => setTab(key)}
              className={`bg-white rounded-xl p-3 shadow-sm border cursor-pointer hover:shadow-md transition ${tab === key ? "border-[#B7102A] shadow-md" : "border-[#F0F0F0]"}`}
            >
              <p className="text-xs text-[#6B7280] mb-1">{cfg.text}</p>
              <p className={`text-xl font-bold ${tab === key ? "text-[#B7102A]" : "text-[#1C1B1B]"}`}>
                {stats[key] || 0}
              </p>
            </div>
          ))}
        </div>

        {/* Search + Filter tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#F0F0F0] mb-4">
          <div className="p-4 border-b border-[#F5F5F5]">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm theo mã đơn, tên, SĐT..."
              className="w-full max-w-md px-4 py-2 text-sm border-2 border-[#E5E7EB] rounded-xl outline-none focus:border-[#B7102A] transition"
            />
          </div>
          <div className="flex overflow-x-auto">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition ${
                  tab === t.key
                    ? "border-[#B7102A] text-[#B7102A]"
                    : "border-transparent text-[#6B7280] hover:text-[#1C1B1B]"
                }`}
              >
                {t.label}
                {t.key !== "all" && stats[t.key] > 0 && (
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${t.key === "cancel_requested" ? "bg-orange-500 text-white" : "bg-[#F0F0F0] text-[#6B7280]"}`}>
                    {stats[t.key]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Orders table */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#F0F0F0] overflow-hidden">
          {loading ? (
            <div className="p-10 text-center">
              <svg className="animate-spin text-[#B7102A] mx-auto" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-[#9CA3AF] text-sm">Không có đơn hàng nào</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F9F9F9] border-b border-[#F0F0F0]">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#6B7280]">Mã đơn</th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#6B7280]">Khách hàng</th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#6B7280]">Sản phẩm</th>
                    <th className="text-right px-4 py-3 text-xs font-bold text-[#6B7280]">Tổng tiền</th>
                    <th className="text-center px-4 py-3 text-xs font-bold text-[#6B7280]">Trạng thái</th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#6B7280]">Thời gian</th>
                    <th className="text-center px-4 py-3 text-xs font-bold text-[#6B7280]">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F5]">
                  {orders.map((order) => {
                    const cfg  = STATUS_CONFIG[order.orderStatus] ?? STATUS_CONFIG.pending;
                    const next = VALID_NEXT[order.orderStatus] || [];
                    const isCancelReq = order.orderStatus === "cancel_requested";

                    return (
                      <tr key={order._id} className="hover:bg-[#FAFAFA] transition">
                        <td className="px-4 py-3">
                          <Link to={`/admin/don-hang/${order._id}`} className="font-mono text-xs font-bold text-[#B7102A] hover:underline">
                            {order.orderCode}
                          </Link>
                          <p className="text-[11px] text-[#9CA3AF] mt-0.5">COD</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#1C1B1B] text-xs">{order.shippingAddress.fullName}</p>
                          <p className="text-[11px] text-[#9CA3AF]">{order.shippingAddress.phone}</p>
                          {order.userId?.email && (
                            <p className="text-[11px] text-[#9CA3AF]">{order.userId.email}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-[#1C1B1B] line-clamp-1">{order.items?.[0]?.name}</p>
                          {order.items.length > 1 && (
                            <p className="text-[11px] text-[#9CA3AF]">+{order.items.length - 1} sản phẩm khác</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <p className="font-bold text-[#B7102A] text-xs">{formatPrice(order.totalAmount)}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full ${cfg.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                            {cfg.text}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[11px] text-[#6B7280]">
                            {new Date(order.createdAt).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isCancelReq ? (
                            <div className="flex gap-1 justify-center">
                              <button
                                onClick={() => { setSelectedOrder(order); setCancelAction("approve"); setCancelModal(true); }}
                                className="text-[11px] px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium"
                              >
                                Duyệt huỷ
                              </button>
                              <button
                                onClick={() => { setSelectedOrder(order); setCancelAction("reject"); setCancelModal(true); }}
                                className="text-[11px] px-3 py-1.5 bg-[#1C1B1B] text-white rounded-lg hover:bg-[#374151] transition font-medium"
                              >
                                Từ chối
                              </button>
                            </div>
                          ) : next.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              {next.map(ns => (
                                <button
                                  key={ns}
                                  onClick={() => updateStatus(order._id, ns)}
                                  disabled={updatingId === order._id}
                                  className={`text-[11px] px-3 py-1.5 rounded-lg font-medium transition disabled:opacity-50 ${
                                    ns === "cancelled"
                                      ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                                      : "bg-[#1C1B1B] text-white hover:bg-[#B7102A]"
                                  }`}
                                >
                                  {updatingId === order._id ? "..." : NEXT_LABELS[ns] || ns}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#9CA3AF]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 p-4 border-t border-[#F5F5F5]">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="w-8 h-8 rounded-lg border flex items-center justify-center disabled:opacity-40 hover:bg-[#F5F5F5]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold ${page === p ? "bg-[#B7102A] text-white" : "border hover:bg-[#F5F5F5]"}`}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-8 h-8 rounded-lg border flex items-center justify-center disabled:opacity-40 hover:bg-[#F5F5F5]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal xử lý yêu cầu huỷ */}
      {cancelModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-[#1C1B1B] mb-1">
              {cancelAction === "approve" ? "Xác nhận duyệt yêu cầu huỷ" : "Từ chối yêu cầu huỷ"}
            </h3>
            <p className="text-sm text-[#6B7280] mb-2">Đơn: <strong className="font-mono">{selectedOrder.orderCode}</strong></p>
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-4 text-sm text-orange-700">
              Lý do của khách: <strong>{selectedOrder.cancelRequest?.reason}</strong>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Ghi chú phản hồi</label>
              <textarea
                value={cancelNote}
                onChange={e => setCancelNote(e.target.value)}
                placeholder={cancelAction === "approve" ? "Xác nhận đồng ý huỷ..." : "Lý do từ chối..."}
                rows={2}
                className="w-full px-4 py-2 text-sm border-2 border-[#E5E7EB] rounded-xl outline-none focus:border-[#B7102A] transition resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setCancelModal(false)}
                className="flex-1 py-2.5 text-sm font-bold border-2 border-[#E5E7EB] rounded-xl hover:bg-[#F5F5F5] transition">
                Huỷ bỏ
              </button>
              <button onClick={handleCancelRequest}
                className={`flex-1 py-2.5 text-sm font-bold text-white rounded-xl transition ${cancelAction === "approve" ? "bg-red-500 hover:bg-red-600" : "bg-[#1C1B1B] hover:bg-[#374151]"}`}>
                {cancelAction === "approve" ? "✅ Duyệt huỷ" : "❌ Từ chối"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
