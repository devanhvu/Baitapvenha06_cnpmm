import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SET_CART, CART_LOADING } from "@/action/type";
import { formatPrice } from "@/data/mockProducts";

const API_BASE = "http://localhost:8888/api/cart";
const SHIPPING = 30000;

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totalItems, totalPrice, isLoading } = useSelector((s: any) => s.cart);
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);
  const [clearing, setClearing] = useState(false);

  // Load cart khi vào trang
  useEffect(() => {
    if (!isAuthenticated) return;
    const load = async () => {
      dispatch({ type: CART_LOADING, payload: true });
      try {
        const res = await fetch(API_BASE, { credentials: "include" });
        if (res.ok) dispatch({ type: SET_CART, payload: await res.json() });
      } catch {
        dispatch({ type: CART_LOADING, payload: false });
      }
    };
    load();
  }, [isAuthenticated, dispatch]);

  const handleUpdateQty = async (itemId: string, qty: number) => {
    try {
      const res = await fetch(`${API_BASE}/update`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: qty }),
      });
      if (res.ok) dispatch({ type: SET_CART, payload: await res.json() });
    } catch (e) { console.error(e); }
  };

  const handleRemove = async (itemId: string) => {
    try {
      const res = await fetch(`${API_BASE}/remove/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) dispatch({ type: SET_CART, payload: await res.json() });
    } catch (e) { console.error(e); }
  };

  const handleClear = async () => {
    if (!confirm("Xóa toàn bộ giỏ hàng?")) return;
    setClearing(true);
    try {
      const res = await fetch(`${API_BASE}/clear`, { method: "DELETE", credentials: "include" });
      if (res.ok) dispatch({ type: SET_CART, payload: { items: [] } });
    } catch (e) { console.error(e); }
    finally { setClearing(false); }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-4">
          <p className="text-xl font-bold text-[#1C1B1B]">Vui lòng đăng nhập để xem giỏ hàng</p>
          <Link to="/login" className="px-6 py-2.5 bg-[#B7102A] text-white font-bold rounded-full hover:bg-[#9a0d23] transition">
            Đăng nhập
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const shippingFee = totalPrice > 0 ? SHIPPING : 0;
  const grandTotal = totalPrice + shippingFee;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-4 md:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-6">
          <Link to="/" className="hover:text-[#B7102A]">Trang chủ</Link>
          <span>/</span>
          <span className="text-[#1C1B1B] font-medium">Giỏ hàng</span>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#1C1B1B]">
            Giỏ hàng
            {totalItems > 0 && (
              <span className="ml-2 text-base font-normal text-[#6B7280]">({totalItems} sản phẩm)</span>
            )}
          </h1>
          {items.length > 0 && (
            <button
              onClick={handleClear}
              disabled={clearing}
              className="text-xs text-[#9CA3AF] hover:text-[#B7102A] transition font-medium flex items-center gap-1"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
              </svg>
              Xóa tất cả
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex gap-4 animate-pulse">
                <div className="w-24 h-24 bg-[#E5E7EB] rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-3 pt-2">
                  <div className="h-4 bg-[#E5E7EB] rounded w-2/3" />
                  <div className="h-3 bg-[#E5E7EB] rounded w-1/3" />
                  <div className="h-5 bg-[#E5E7EB] rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
            </svg>
            <div>
              <p className="text-xl font-bold text-[#1C1B1B] mb-1">Giỏ hàng của bạn đang trống</p>
              <p className="text-sm text-[#6B7280]">Hãy thêm sản phẩm vào giỏ để tiếp tục mua sắm</p>
            </div>
            <Link
              to="/san-pham"
              className="px-6 py-3 bg-[#1C1B1B] text-white font-bold text-sm rounded-xl hover:bg-[#B7102A] transition"
            >
              Khám phá sản phẩm →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items list */}
            <div className="lg:col-span-2 space-y-3">
              {items.map((item: any) => (
                <div key={item._id} className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border border-[#F0F0F0]">
                  {/* Ảnh */}
                  <Link to={`/san-pham/${item.slug}`} className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-[#F5F5F5]">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/san-pham/${item.slug}`}
                          className="text-sm font-bold text-[#1C1B1B] hover:text-[#B7102A] transition line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#9CA3AF] mt-0.5">
                          Size: <strong>{item.size}</strong>
                          {item.color && <> · Màu: <strong>{item.color}</strong></>}
                        </p>
                      </div>
                      {/* Nút xóa */}
                      <button
                        onClick={() => handleRemove(item._id)}
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#FFF0F3] hover:text-[#B7102A] text-[#9CA3AF] transition"
                        aria-label="Xóa"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Qty */}
                      <div className="flex items-center border-2 border-[#E5E7EB] rounded-xl overflow-hidden">
                        <button
                          onClick={() => handleUpdateQty(item._id, item.quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#F5F5F5] transition text-lg font-bold text-[#374151]"
                          aria-label="Giảm"
                        >
                          −
                        </button>
                        <span className="w-9 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(item._id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#F5F5F5] transition text-lg font-bold text-[#374151] disabled:opacity-30"
                          aria-label="Tăng"
                        >
                          +
                        </button>
                      </div>

                      {/* Giá */}
                      <div className="text-right">
                        <p className="text-base font-bold text-[#B7102A]">
                          {formatPrice((item.discountPrice ?? item.price) * item.quantity)}
                        </p>
                        {item.discountPrice && (
                          <p className="text-xs text-[#9CA3AF] line-through">{formatPrice(item.price * item.quantity)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Tiếp tục mua sắm */}
              <Link
                to="/san-pham"
                className="inline-flex items-center gap-2 text-sm text-[#374151] hover:text-[#B7102A] transition font-medium mt-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Tiếp tục mua sắm
              </Link>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] sticky top-20">
                <h2 className="text-base font-bold text-[#1C1B1B] mb-4">Tóm tắt đơn hàng</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-[#374151]">
                    <span>Tạm tính ({totalItems} SP)</span>
                    <span className="font-semibold">{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-[#374151]">
                    <span>Phí vận chuyển</span>
                    <span className="font-semibold text-green-600">
                      {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="border-t border-[#F0F0F0] pt-3 flex justify-between">
                    <span className="font-bold text-[#1C1B1B]">Tổng cộng</span>
                    <span className="font-bold text-[#B7102A] text-lg">{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <button
                  id="cart-checkout-btn"
                  onClick={() => navigate("/thanh-toan")}
                  className="w-full mt-5 py-3.5 bg-[#B7102A] text-white font-bold text-sm rounded-xl hover:bg-[#9a0d23] transition flex items-center justify-center gap-2"
                >
                  Tiến hành thanh toán
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>

                <p className="text-center text-[11px] text-[#9CA3AF] mt-3">
                  🔒 Thanh toán bảo mật & an toàn
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
