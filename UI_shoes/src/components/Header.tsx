import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { LOGOUT, TOGGLE_DRAWER } from "../action/type";


export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  const user = useSelector((state: any) => state.auth.user);
  const totalItems = useSelector((state: any) => state.cart.totalItems);


  const handleLogout = () => {
    dispatch({ type: LOGOUT });
    navigate("/login");
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between gap-8">
        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <span className="font-display text-2xl tracking-tight text-[#1C1B1B]">
            SNEAK<span className="text-[#B7102A]">X</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className="font-bold text-xs text-[#B7102A] border-b-2 border-[#B7102A] pb-1 leading-none"
          >
            Trang chủ
          </Link>
          <Link
            to="/san-pham"
            className="font-bold text-xs text-[#1C1B1B] hover:text-[#B7102A] transition-colors leading-none"
          >
            Sản phẩm
          </Link>
          <Link
            to="/khuyen-mai"
            className="font-bold text-xs text-[#1C1B1B] hover:text-[#B7102A] transition-colors leading-none"
          >
            Khuyến mãi
          </Link>
          <Link
            to="/lien-he"
            className="font-bold text-xs text-[#1C1B1B] hover:text-[#B7102A] transition-colors leading-none"
          >
            Liên hệ
          </Link>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-4 ml-auto md:ml-0">
          {/* Search */}
          <button className="text-[#1C1B1B] hover:text-[#B7102A] transition-colors" aria-label="Tìm kiếm">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M16.6 18L10.3 11.7C9.8 12.1 9.225 12.4167 8.575 12.65C7.925 12.8833 7.23333 13 6.5 13C4.68333 13 3.14583 12.3708 1.8875 11.1125C0.629167 9.85417 0 8.31667 0 6.5C0 4.68333 0.629167 3.14583 1.8875 1.8875C3.14583 0.629167 4.68333 0 6.5 0C8.31667 0 9.85417 0.629167 11.1125 1.8875C12.3708 3.14583 13 4.68333 13 6.5C13 7.23333 12.8833 7.925 12.65 8.575C12.4167 9.225 12.1 9.8 11.7 10.3L18 16.6L16.6 18ZM6.5 11C7.75 11 8.8125 10.5625 9.6875 9.6875C10.5625 8.8125 11 7.75 11 6.5C11 5.25 10.5625 4.1875 9.6875 3.3125C8.8125 2.4375 7.75 2 6.5 2C5.25 2 4.1875 2.4375 3.3125 3.3125C2.4375 4.1875 2 5.25 2 6.5C2 7.75 2.4375 8.8125 3.3125 9.6875C4.1875 10.5625 5.25 11 6.5 11Z" fill="currentColor"/>
            </svg>
          </button>

          {/* Cart */}
          <button
            onClick={() => dispatch({ type: TOGGLE_DRAWER })}
            className="relative text-[#1C1B1B] hover:text-[#B7102A] transition-colors"
            aria-label="Giỏ hàng"
            id="header-cart-btn"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M6 20C5.45 20 4.97917 19.8042 4.5875 19.4125C4.19583 19.0208 4 18.55 4 18C4 17.45 4.19583 16.9792 4.5875 16.5875C4.97917 16.1958 5.45 16 6 16C6.55 16 7.02083 16.1958 7.4125 16.5875C7.80417 16.9792 8 17.45 8 18C8 18.55 7.80417 19.0208 7.4125 19.4125C7.02083 19.8042 6.55 20 6 20ZM16 20C15.45 20 14.9792 19.8042 14.5875 19.4125C14.1958 19.0208 14 18.55 14 18C14 17.45 14.1958 16.9792 14.5875 16.5875C14.9792 16.1958 15.45 16 16 16C16.55 16 17.0208 16.1958 17.4125 16.5875C17.8042 16.9792 18 17.45 18 18C18 18.55 17.8042 19.0208 17.4125 19.4125C17.0208 19.8042 16.55 20 16 20ZM5.15 4L7.55 9H14.55L17.3 4H5.15ZM4.2 2H18.95C19.3333 2 19.625 2.17083 19.825 2.5125C20.025 2.85417 20.0333 3.2 19.85 3.55L16.3 9.95C16.1167 10.2833 15.8708 10.5417 15.5625 10.725C15.2542 10.9083 14.9167 11 14.55 11H7.1L6 13H18V15H6C5.25 15 4.68333 14.6708 4.3 14.0125C3.91667 13.3542 3.9 12.7 4.25 12.05L5.6 9.6L2 2H0V0H3.25L4.2 2Z" fill="currentColor"/>
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#B7102A] text-white text-[10px] font-bold min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center leading-none">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>

          {/* Divider + Profile */}
          <div className="hidden md:flex items-center pl-4 border-l border-[#C4C7C7] gap-3">
            {isAuthenticated && user ? (
              <>
                <div className="flex flex-col items-end">
                  <span className="text-[11px] font-bold text-[#6B7280] uppercase leading-[1.6]">
                    {user.role || "Thành viên"}
                  </span>
                  <span className="text-sm font-bold text-[#1C1B1B] leading-[1.4]">
                    {user.username || user.email || "Người dùng"}
                  </span>
                </div>
                <div
                  className="relative"
                  onMouseEnter={() => setUserMenuOpen(true)}
                  onMouseLeave={() => setUserMenuOpen(false)}
                >
                  <img
                    src={
                      user.avatar ||
                      `https://api.dicebear.com/7.x/thumbs/svg?seed=${user.username}`
                    }
                    alt={`Avatar của ${user.username}`}
                    className="w-10 h-10 rounded-full border-2 border-[#B7102A] object-cover cursor-pointer"
                  />
                  {/* Dropdown menu */}
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full pt-1 z-50 min-w-[180px]">
                      <div className="bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
                        {/* Đơn hàng của tôi */}
                        <Link
                          to="/don-hang"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1C1B1B] hover:text-[#B7102A] hover:bg-[#fff5f6] transition-colors font-medium"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                            <rect x="9" y="3" width="6" height="4" rx="1"/>
                            <line x1="9" y1="12" x2="15" y2="12"/>
                            <line x1="9" y1="16" x2="12" y2="16"/>
                          </svg>
                          Đơn hàng của tôi
                        </Link>

                        {/* Admin: Quản lý đơn hàng */}
                        {user.role === "admin" && (
                          <Link
                            to="/admin/don-hang"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors font-bold border-t border-gray-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="7" height="7"/>
                              <rect x="14" y="3" width="7" height="7"/>
                              <rect x="14" y="14" width="7" height="7"/>
                              <rect x="3" y="14" width="7" height="7"/>
                            </svg>
                            Quản lý đơn hàng
                          </Link>
                        )}

                        {/* Đăng xuất */}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1C1B1B] hover:text-[#B7102A] hover:bg-[#fff5f6] transition-colors font-medium border-t border-gray-100"
                          aria-label="Đăng xuất"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                          </svg>
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 bg-[#B7102A] text-white text-xs font-bold rounded-full hover:bg-[#9a0d23] transition-colors"
              >
                Đăng nhập
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-[#1C1B1B]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-1">
          <Link to="/" className="font-bold text-sm text-[#B7102A] py-2" onClick={() => setMobileOpen(false)}>Trang chủ</Link>
          <Link to="/san-pham" className="font-bold text-sm text-[#1C1B1B] py-2" onClick={() => setMobileOpen(false)}>Sản phẩm</Link>
          <Link to="/khuyen-mai" className="font-bold text-sm text-[#1C1B1B] py-2" onClick={() => setMobileOpen(false)}>Khuyến mãi</Link>
          <Link to="/lien-he" className="font-bold text-sm text-[#1C1B1B] py-2" onClick={() => setMobileOpen(false)}>Liên hệ</Link>
          {isAuthenticated && (
            <>
              <div className="border-t border-gray-100 mt-2 pt-2">
                <Link
                  to="/don-hang"
                  className="flex items-center gap-2 font-bold text-sm text-[#1C1B1B] py-2"
                  onClick={() => setMobileOpen(false)}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                    <rect x="9" y="3" width="6" height="4" rx="1"/>
                  </svg>
                  Đơn hàng của tôi
                </Link>
                {user?.role === "admin" && (
                  <Link
                    to="/admin/don-hang"
                    className="flex items-center gap-2 font-bold text-sm text-indigo-600 py-2"
                    onClick={() => setMobileOpen(false)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                    </svg>
                    Quản lý đơn hàng
                  </Link>
                )}
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="flex items-center gap-2 font-bold text-sm text-[#B7102A] py-2 w-full text-left"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Đăng xuất
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
