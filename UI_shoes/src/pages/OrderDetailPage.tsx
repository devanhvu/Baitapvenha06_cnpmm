import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { formatPrice } from "@/data/mockProducts";

const API_ORDER = "http://localhost:8888/api/orders";

const STEPS = [
  { key: "pending",   label: "Đơn hàng mới",        icon: "📋" },
  { key: "confirmed", label: "Đã xác nhận",           icon: "✅" },
  { key: "preparing", label: "Đang chuẩn bị hàng",   icon: "📦" },
  { key: "shipping",  label: "Đang giao hàng",        icon: "🚚" },
  { key: "delivered", label: "Đã giao thành công",   icon: "🎉" },
];

const STATUS_ORDER = ["pending", "confirmed", "preparing", "shipping", "delivered"];

const STATUS_LABEL: Record<string, { text: string; color: string; dot: string }> = {
  pending:          { text: "Chờ xác nhận",         color: "text-amber-600 bg-amber-50 border-amber-200",   dot: "bg-amber-400" },
  confirmed:        { text: "Đã xác nhận",           color: "text-blue-600 bg-blue-50 border-blue-200",     dot: "bg-blue-400" },
  preparing:        { text: "Đang chuẩn bị hàng",   color: "text-indigo-600 bg-indigo-50 border-indigo-200",dot: "bg-indigo-400" },
  shipping:         { text: "Đang giao hàng",        color: "text-purple-600 bg-purple-50 border-purple-200",dot: "bg-purple-400" },
  delivered:        { text: "Đã giao thành công",   color: "text-green-600 bg-green-50 border-green-200",   dot: "bg-green-500" },
  cancelled:        { text: "Đã huỷ",                color: "text-red-500 bg-red-50 border-red-200",         dot: "bg-red-400" },
  cancel_requested: { text: "Yêu cầu huỷ",          color: "text-orange-600 bg-orange-50 border-orange-200",dot: "bg-orange-400" },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    fetch(`${API_ORDER}/${id}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`${API_ORDER}/${id}/cancel`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
        setCancelModal(false);
        setActionMsg(data.message);
      } else {
        setActionMsg(data.message);
      }
    } catch {
      setActionMsg("Lỗi kết nối server.");
    } finally {
      setCancelling(false);
    }
  };

  if (!isAuthenticated) return navigate("/login") as any;

  if (loading) return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center">
        <svg className="animate-spin text-[#B7102A]" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      </div>
      <Footer />
    </div>
  );

  if (!order) return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <p className="text-lg font-bold">Không tìm thấy đơn hàng</p>
        <Link to="/don-hang" className="px-6 py-2.5 bg-[#B7102A] text-white font-bold rounded-full">
          Xem tất cả đơn
        </Link>
      </div>
      <Footer />
    </div>
  );

  const st = STATUS_LABEL[order.orderStatus] ?? STATUS_LABEL.pending;
  const isCancelled = ["cancelled", "cancel_requested"].includes(order.orderStatus);
  const currentIdx  = STATUS_ORDER.indexOf(order.orderStatus);

  // Quy tắc nút huỷ
  const minutesSince = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
  const canCancelNow  = ["pending", "confirmed"].includes(order.orderStatus) && minutesSince <= 30;
  const canRequestCancel = order.orderStatus === "preparing";
  const showCancelBtn = canCancelNow || canRequestCancel;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[900px] mx-auto w-full px-4 md:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-6">
          <Link to="/" className="hover:text-[#B7102A]">Trang chủ</Link>
          <span>/</span>
          <Link to="/don-hang" className="hover:text-[#B7102A]">Đơn hàng</Link>
          <span>/</span>
          <span className="text-[#1C1B1B] font-medium font-mono">{order.orderCode}</span>
        </nav>

        {/* Header card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#9CA3AF] mb-0.5">Mã đơn hàng</p>
              <p className="text-lg font-bold text-[#1C1B1B] font-mono">{order.orderCode}</p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Đặt lúc: {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full border flex items-center gap-1.5 ${st.color}`}>
                <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                {st.text}
              </span>
              {showCancelBtn && (
                <button
                  onClick={() => setCancelModal(true)}
                  className="text-xs px-4 py-1.5 border-2 border-red-300 text-red-500 rounded-lg hover:bg-red-50 transition font-medium"
                >
                  {canCancelNow ? "Huỷ đơn" : "Yêu cầu huỷ"}
                </button>
              )}
            </div>
          </div>

          {/* Thông báo yêu cầu huỷ */}
          {order.orderStatus === "cancel_requested" && (
            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-xl text-sm text-orange-700">
              ⏳ Bạn đã gửi yêu cầu huỷ đơn. Lý do: <strong>{order.cancelRequest?.reason}</strong><br />
              Shop đang xem xét yêu cầu của bạn, vui lòng chờ.
            </div>
          )}

          {/* Thông báo action */}
          {actionMsg && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
              {actionMsg}
            </div>
          )}
        </div>

        {/* ── Timeline theo dõi ── */}
        {!isCancelled && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] mb-5">
            <h2 className="text-sm font-bold text-[#1C1B1B] mb-5">Theo dõi đơn hàng</h2>
            <div className="relative">
              {/* Line nối */}
              <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-[#E5E7EB]" />
              <div
                className="absolute left-5 top-5 w-0.5 bg-[#B7102A] transition-all duration-500"
                style={{ height: `${Math.max(0, currentIdx) * (100 / (STEPS.length - 1))}%` }}
              />

              <div className="space-y-6">
                {STEPS.map((step, idx) => {
                  const done    = idx < currentIdx;
                  const current = idx === currentIdx;
                  const histEntry = order.statusHistory?.find((h: any) => h.status === step.key);

                  return (
                    <div key={step.key} className="flex items-start gap-4 relative">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 border-2 transition-all ${
                        done    ? "bg-[#B7102A] border-[#B7102A] text-white" :
                        current ? "bg-white border-[#B7102A] shadow-md" :
                                  "bg-white border-[#E5E7EB]"
                      }`}>
                        {done ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          <span className="text-base">{step.icon}</span>
                        )}
                      </div>

                      {/* Nội dung */}
                      <div className="pt-1.5">
                        <p className={`text-sm font-bold ${done || current ? "text-[#1C1B1B]" : "text-[#9CA3AF]"}`}>
                          {step.label}
                          {current && (
                            <span className="ml-2 text-xs font-normal text-[#B7102A] animate-pulse">● Đang ở bước này</span>
                          )}
                        </p>
                        {histEntry && (
                          <p className="text-xs text-[#6B7280] mt-0.5">
                            {new Date(histEntry.changedAt).toLocaleString("vi-VN")}
                            {histEntry.changedBy === "auto" && " · Tự động xác nhận"}
                            {histEntry.note && histEntry.changedBy !== "auto" && ` · ${histEntry.note}`}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Huỷ đơn timeline */}
        {isCancelled && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-5">
            <p className="text-sm font-bold text-red-600 mb-1">🚫 Đơn hàng đã bị huỷ</p>
            {order.cancelRequest?.reason && (
              <p className="text-xs text-red-500">Lý do: {order.cancelRequest.reason}</p>
            )}
            {order.cancelledAt && (
              <p className="text-xs text-red-400 mt-1">
                Huỷ lúc: {new Date(order.cancelledAt).toLocaleString("vi-VN")}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Địa chỉ giao hàng */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0]">
            <h2 className="text-sm font-bold text-[#1C1B1B] mb-3 flex items-center gap-2">
              📍 Địa chỉ giao hàng
            </h2>
            <p className="text-sm font-bold">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-[#6B7280]">{order.shippingAddress.phone}</p>
            <p className="text-xs text-[#6B7280] mt-1">
              {order.shippingAddress.street}, {order.shippingAddress.ward},{" "}
              {order.shippingAddress.district}, {order.shippingAddress.province}
            </p>
            {order.note && (
              <p className="text-xs text-[#9CA3AF] mt-2 italic">📝 Ghi chú: {order.note}</p>
            )}
          </div>

          {/* Thanh toán */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0]">
            <h2 className="text-sm font-bold text-[#1C1B1B] mb-3">💳 Thanh toán</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#6B7280]">
                <span>Phương thức</span>
                <span className="font-medium text-[#1C1B1B]">Thanh toán khi nhận (COD)</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Tiền hàng</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Phí vận chuyển</span>
                <span>{formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#1C1B1B] pt-2 border-t border-[#F0F0F0]">
                <span>Tổng cộng</span>
                <span className="text-[#B7102A] text-base">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sản phẩm */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] mt-5">
          <h2 className="text-sm font-bold text-[#1C1B1B] mb-4">📦 Sản phẩm đã mua</h2>
          <div className="space-y-4">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex gap-4 pb-4 border-b border-[#F5F5F5] last:border-0 last:pb-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#1C1B1B] line-clamp-2">{item.name}</p>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">
                    Size: {item.size}{item.color && ` · Màu: ${item.color}`} · x{item.quantity}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-[#B7102A]">
                    {formatPrice((item.discountPrice ?? item.price) * item.quantity)}
                  </p>
                  {item.discountPrice && (
                    <p className="text-xs text-[#9CA3AF] line-through">{formatPrice(item.price * item.quantity)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-5">
          <Link to="/don-hang" className="flex-1 py-3 text-center text-sm font-bold border-2 border-[#E5E7EB] rounded-xl text-[#374151] hover:border-[#1C1B1B] transition">
            ← Tất cả đơn hàng
          </Link>
          <Link to="/san-pham" className="flex-1 py-3 text-center text-sm font-bold bg-[#1C1B1B] text-white rounded-xl hover:bg-[#B7102A] transition">
            Mua thêm sản phẩm
          </Link>
        </div>
      </main>

      {/* Modal Huỷ đơn */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-[#1C1B1B] mb-2">
              {canCancelNow ? "Xác nhận huỷ đơn hàng" : "Gửi yêu cầu huỷ đơn hàng"}
            </h3>
            <p className="text-sm text-[#6B7280] mb-4">
              {canCancelNow
                ? "Đơn hàng sẽ được huỷ ngay lập tức."
                : "Shop đang chuẩn bị hàng. Yêu cầu huỷ sẽ được gửi đến shop để xem xét."}
            </p>

            {(canRequestCancel) && (
              <div className="mb-4">
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Lý do huỷ đơn <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={cancelReason}
                  onChange={e => setCancelReason(e.target.value)}
                  placeholder="Nhập lý do huỷ đơn..."
                  rows={3}
                  className="w-full px-4 py-2.5 text-sm border-2 border-[#E5E7EB] rounded-xl outline-none focus:border-[#B7102A] transition resize-none"
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setCancelModal(false)}
                className="flex-1 py-2.5 text-sm font-bold border-2 border-[#E5E7EB] rounded-xl text-[#374151] hover:bg-[#F5F5F5] transition"
              >
                Quay lại
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling || (canRequestCancel && !cancelReason.trim())}
                className="flex-1 py-2.5 text-sm font-bold bg-red-500 text-white rounded-xl hover:bg-red-600 transition disabled:opacity-50"
              >
                {cancelling ? "Đang xử lý..." : canCancelNow ? "Xác nhận huỷ" : "Gửi yêu cầu"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
