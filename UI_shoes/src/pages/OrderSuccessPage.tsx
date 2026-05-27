import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { formatPrice } from "@/data/mockProducts";

const API_ORDER = "http://localhost:8888/api/orders";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending:   { label: "Chờ xác nhận", color: "bg-amber-50 text-amber-600 border-amber-200" },
  confirmed: { label: "Đã xác nhận",  color: "bg-blue-50 text-blue-600 border-blue-200" },
  shipping:  { label: "Đang giao",    color: "bg-purple-50 text-purple-600 border-purple-200" },
  delivered: { label: "Đã giao",      color: "bg-green-50 text-green-600 border-green-200" },
  cancelled: { label: "Đã huỷ",       color: "bg-red-50 text-red-500 border-red-200" },
};

export default function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useLocation();
  const [order, setOrder] = useState<any>(state?.order || null);
  const [loading, setLoading] = useState(!state?.order);

  useEffect(() => {
    if (state?.order || !id) return;
    fetch(`${API_ORDER}/${id}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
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
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-lg font-bold">Không tìm thấy đơn hàng</p>
          <Link to="/" className="px-6 py-2.5 bg-[#B7102A] text-white font-bold rounded-full">Về trang chủ</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const status = STATUS_MAP[order.orderStatus] ?? STATUS_MAP.pending;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[640px] mx-auto w-full px-4 py-10">
        {/* Success banner */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[#1C1B1B] mb-1">Đặt hàng thành công!</h1>
          <p className="text-sm text-[#6B7280]">Cảm ơn bạn đã tin tưởng mua sắm tại SNEAKX</p>
        </div>

        {/* Order info card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-[#9CA3AF] mb-0.5">Mã đơn hàng</p>
              <p className="text-base font-bold text-[#1C1B1B] font-mono">{order.orderCode}</p>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${status.color}`}>
              {status.label}
            </span>
          </div>

          {/* Địa chỉ */}
          <div className="bg-[#F9F9F9] rounded-xl p-3 mb-4">
            <p className="text-xs font-semibold text-[#374151] mb-2 flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              Giao đến
            </p>
            <p className="text-sm font-bold text-[#1C1B1B]">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-[#6B7280]">{order.shippingAddress.phone}</p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {order.shippingAddress.street}, {order.shippingAddress.ward}, {order.shippingAddress.district}, {order.shippingAddress.province}
            </p>
          </div>

          {/* Sản phẩm */}
          <div className="space-y-3 mb-4">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#1C1B1B] line-clamp-1">{item.name}</p>
                  <p className="text-[11px] text-[#9CA3AF]">Size: {item.size} · x{item.quantity}</p>
                </div>
                <p className="text-xs font-bold text-[#B7102A] flex-shrink-0">
                  {formatPrice((item.discountPrice ?? item.price) * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Tổng tiền */}
          <div className="border-t border-[#F0F0F0] pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#6B7280]">
              <span>Tiền hàng</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#6B7280]">
              <span>Phí vận chuyển</span>
              <span>{formatPrice(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#1C1B1B] pt-1">
              <span>Tổng thanh toán</span>
              <span className="text-[#B7102A] text-base">{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          {/* Phương thức */}
          <div className="mt-3 flex items-center gap-2 text-xs text-[#6B7280]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
            <span>Thanh toán khi nhận hàng (COD)</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            to="/san-pham"
            className="flex-1 py-3 text-center text-sm font-bold text-[#374151] border-2 border-[#E5E7EB] rounded-xl hover:border-[#1C1B1B] transition"
          >
            Tiếp tục mua sắm
          </Link>
          <Link
            to="/don-hang"
            className="flex-1 py-3 text-center text-sm font-bold text-white bg-[#1C1B1B] rounded-xl hover:bg-[#B7102A] transition"
          >
            Xem đơn hàng
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
