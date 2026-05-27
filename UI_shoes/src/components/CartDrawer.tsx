import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { CLOSE_DRAWER, SET_CART, CART_LOADING } from "@/action/type";
import { formatPrice } from "@/data/mockProducts";

const API_BASE = "http://localhost:8888/api/cart";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { drawerOpen, items, totalItems, totalPrice, isLoading } = useSelector(
    (s: any) => s.cart
  );
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);

  // Fetch cart mỗi lần mở drawer
  useEffect(() => {
    if (!drawerOpen || !isAuthenticated) return;

    const fetchCart = async () => {
      dispatch({ type: CART_LOADING, payload: true });
      try {
        const res = await fetch(API_BASE, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          dispatch({ type: SET_CART, payload: data });
        }
      } catch {
        dispatch({ type: CART_LOADING, payload: false });
      }
    };
    fetchCart();
  }, [drawerOpen, isAuthenticated, dispatch]);

  // Đóng bằng phím Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch({ type: CLOSE_DRAWER });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  const handleUpdateQty = async (itemId: string, qty: number) => {
    try {
      const res = await fetch(`${API_BASE}/update`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: qty }),
      });
      if (res.ok) {
        const data = await res.json();
        dispatch({ type: SET_CART, payload: data });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemove = async (itemId: string) => {
    try {
      const res = await fetch(`${API_BASE}/remove/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        dispatch({ type: SET_CART, payload: data });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleViewCart = () => {
    dispatch({ type: CLOSE_DRAWER });
    navigate("/gio-hang");
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={() => dispatch({ type: CLOSE_DRAWER })}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Giỏ hàng"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0F0F0]">
          <div className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1C1B1B" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            <h2 className="text-lg font-bold text-[#1C1B1B]">Giỏ hàng</h2>
            {totalItems > 0 && (
              <span className="bg-[#B7102A] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={() => dispatch({ type: CLOSE_DRAWER })}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F5F5F5] transition"
            aria-label="Đóng"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!isAuthenticated ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <p className="text-[#6B7280] font-medium">Đăng nhập để xem giỏ hàng</p>
              <Link
                to="/login"
                onClick={() => dispatch({ type: CLOSE_DRAWER })}
                className="px-5 py-2 bg-[#B7102A] text-white text-sm font-bold rounded-full hover:bg-[#9a0d23] transition"
              >
                Đăng nhập
              </Link>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-18 h-18 bg-[#E5E7EB] rounded-xl flex-shrink-0 w-[72px] h-[72px]" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 bg-[#E5E7EB] rounded w-3/4" />
                    <div className="h-3 bg-[#E5E7EB] rounded w-1/2" />
                    <div className="h-4 bg-[#E5E7EB] rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <p className="text-[#6B7280] font-medium">Giỏ hàng trống</p>
              <button
                onClick={() => { dispatch({ type: CLOSE_DRAWER }); navigate("/san-pham"); }}
                className="px-5 py-2 bg-[#1C1B1B] text-white text-sm font-bold rounded-full hover:bg-[#B7102A] transition"
              >
                Khám phá sản phẩm
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item: any) => (
                <div key={item._id} className="flex gap-3 pb-4 border-b border-[#F5F5F5] last:border-0">
                  {/* Ảnh */}
                  <Link
                    to={`/san-pham/${item.slug}`}
                    onClick={() => dispatch({ type: CLOSE_DRAWER })}
                    className="flex-shrink-0 w-[72px] h-[72px] rounded-xl overflow-hidden bg-[#F5F5F5]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/san-pham/${item.slug}`}
                      onClick={() => dispatch({ type: CLOSE_DRAWER })}
                      className="text-sm font-bold text-[#1C1B1B] line-clamp-2 hover:text-[#B7102A] transition leading-snug"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                      Size: {item.size}
                      {item.color && ` · ${item.color}`}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      {/* Qty controls */}
                      <div className="flex items-center border border-[#E5E7EB] rounded-lg overflow-hidden">
                        <button
                          onClick={() => handleUpdateQty(item._id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition text-sm"
                          aria-label="Giảm"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(item._id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="w-7 h-7 flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition text-sm disabled:opacity-30"
                          aria-label="Tăng"
                        >
                          +
                        </button>
                      </div>

                      {/* Giá */}
                      <span className="text-sm font-bold text-[#B7102A]">
                        {formatPrice((item.discountPrice ?? item.price) * item.quantity)}
                      </span>
                    </div>
                  </div>

                  {/* Xóa */}
                  <button
                    onClick={() => handleRemove(item._id)}
                    className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-[#9CA3AF] hover:text-[#B7102A] transition mt-1"
                    aria-label="Xóa"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer — chỉ hiện khi có items */}
        {isAuthenticated && items.length > 0 && (
          <div className="border-t border-[#F0F0F0] px-5 py-4 space-y-3">
            {/* Tổng tiền */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B7280]">Tạm tính ({totalItems} sản phẩm)</span>
              <span className="font-bold text-[#1C1B1B] text-base">{formatPrice(totalPrice)}</span>
            </div>
            <p className="text-[11px] text-[#9CA3AF]">Phí vận chuyển sẽ được tính khi thanh toán</p>

            {/* Nút xem giỏ hàng */}
            <button
              id="cart-view-btn"
              onClick={handleViewCart}
              className="w-full py-3 bg-[#1C1B1B] text-white font-bold text-sm rounded-xl hover:bg-[#B7102A] transition-colors"
            >
              Xem giỏ hàng ({totalItems})
            </button>
          </div>
        )}
      </div>
    </>
  );
}
