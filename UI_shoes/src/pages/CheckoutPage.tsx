import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SET_CART } from "@/action/type";
import { formatPrice } from "@/data/mockProducts";

const API_ORDER = "http://localhost:8888/api/orders";
const API_CART  = "http://localhost:8888/api/cart";
const GEO_API   = "https://provinces.open-api.vn/api";
const SHIPPING_FEE = 30000;

interface GeoItem { code: number; name: string; }

interface FormData {
  fullName: string;
  phone: string;
  province: string; provinceName: string;
  district: string; districtName: string;
  ward: string;     wardName: string;
  street: string;
  note: string;
}

const INITIAL_FORM: FormData = {
  fullName: "", phone: "",
  province: "", provinceName: "",
  district: "", districtName: "",
  ward: "",     wardName: "",
  street: "",   note: "",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, totalPrice } = useSelector((s: any) => s.cart);
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);
  const user = useSelector((s: any) => s.auth.user);

  const [form, setForm] = useState<FormData>({
    ...INITIAL_FORM,
    fullName: user?.username || "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [submitting, setSubmitting] = useState(false);

  // Địa chính API state
  const [provinces, setProvinces] = useState<GeoItem[]>([]);
  const [districts, setDistricts] = useState<GeoItem[]>([]);
  const [wards, setWards] = useState<GeoItem[]>([]);
  const [geoLoading, setGeoLoading] = useState(false);

  // Load cart nếu chưa có
  useEffect(() => {
    if (!isAuthenticated) return;
    if (items.length > 0) return;
    fetch(API_CART, { credentials: "include" })
      .then(r => r.json())
      .then(data => dispatch({ type: SET_CART, payload: data }))
      .catch(() => {});
  }, [isAuthenticated]);

  // Load tỉnh/thành
  useEffect(() => {
    fetch(`${GEO_API}/?depth=1`)
      .then(r => r.json())
      .then(setProvinces)
      .catch(() => {});
  }, []);

  // Load quận/huyện khi chọn tỉnh
  useEffect(() => {
    if (!form.province) { setDistricts([]); setWards([]); return; }
    setGeoLoading(true);
    fetch(`${GEO_API}/p/${form.province}?depth=2`)
      .then(r => r.json())
      .then(data => {
        setDistricts(data.districts || []);
        setWards([]);
      })
      .catch(() => {})
      .finally(() => setGeoLoading(false));
  }, [form.province]);

  // Load phường/xã khi chọn quận
  useEffect(() => {
    if (!form.district) { setWards([]); return; }
    setGeoLoading(true);
    fetch(`${GEO_API}/d/${form.district}?depth=2`)
      .then(r => r.json())
      .then(data => setWards(data.wards || []))
      .catch(() => {})
      .finally(() => setGeoLoading(false));
  }, [form.district]);

  // Redirect nếu chưa đăng nhập
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-lg font-bold text-[#1C1B1B]">Vui lòng đăng nhập để thanh toán</p>
          <Link to="/login" className="px-6 py-2.5 bg-[#B7102A] text-white font-bold rounded-full">Đăng nhập</Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Redirect nếu giỏ trống
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-lg font-bold text-[#1C1B1B]">Giỏ hàng trống</p>
          <Link to="/san-pham" className="px-6 py-2.5 bg-[#1C1B1B] text-white font-bold rounded-full">Mua sắm ngay</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const set = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.fullName.trim()) e.fullName = "Vui lòng nhập họ tên";
    if (!/^(0|\+84)[3-9]\d{8}$/.test(form.phone.replace(/\s/g, ""))) e.phone = "Số điện thoại không hợp lệ";
    if (!form.province) e.province = "Vui lòng chọn tỉnh/thành";
    if (!form.district) e.district = "Vui lòng chọn quận/huyện";
    if (!form.ward)     e.ward     = "Vui lòng chọn phường/xã";
    if (!form.street.trim()) e.street = "Vui lòng nhập địa chỉ cụ thể";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch(API_ORDER, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            fullName: form.fullName,
            phone: form.phone,
            province: form.provinceName,
            district: form.districtName,
            ward: form.wardName,
            street: form.street,
          },
          note: form.note,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        // Xóa cart trong Redux
        dispatch({ type: SET_CART, payload: { items: [] } });
        navigate(`/don-hang/thanh-cong/${data.order._id}`, {
          state: { order: data.order },
        });
      } else {
        alert(data.message || "Đặt hàng thất bại.");
      }
    } catch {
      alert("Không thể kết nối server.");
    } finally {
      setSubmitting(false);
    }
  };

  const grandTotal = totalPrice + SHIPPING_FEE;

  const inputCls = (field: keyof FormData) =>
    `w-full px-4 py-2.5 text-sm border-2 rounded-xl outline-none transition bg-white ${
      errors[field]
        ? "border-red-400 focus:border-red-500"
        : "border-[#E5E7EB] focus:border-[#B7102A]"
    }`;

  const selectCls = (field: keyof FormData) =>
    `w-full px-4 py-2.5 text-sm border-2 rounded-xl outline-none transition bg-white ${
      errors[field]
        ? "border-red-400 focus:border-red-500"
        : "border-[#E5E7EB] focus:border-[#B7102A]"
    } disabled:bg-[#F9F9F9] disabled:text-[#9CA3AF]`;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-4 md:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-6">
          <Link to="/" className="hover:text-[#B7102A]">Trang chủ</Link>
          <span>/</span>
          <Link to="/gio-hang" className="hover:text-[#B7102A]">Giỏ hàng</Link>
          <span>/</span>
          <span className="text-[#1C1B1B] font-medium">Thanh toán</span>
        </nav>

        <h1 className="text-2xl font-bold text-[#1C1B1B] mb-6">Thanh toán</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ── CỘT TRÁI: Form địa chỉ ── */}
          <div className="lg:col-span-3 space-y-5">

            {/* Thông tin giao hàng */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0]">
              <h2 className="text-base font-bold text-[#1C1B1B] mb-4 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B7102A" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                Địa chỉ giao hàng
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Họ tên */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={e => set("fullName", e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className={inputCls("fullName")}
                  />
                  {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                </div>

                {/* SĐT */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => set("phone", e.target.value)}
                    placeholder="0901234567"
                    className={inputCls("phone")}
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>

                {/* Tỉnh/Thành */}
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Tỉnh / Thành phố <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.province}
                    onChange={e => {
                      const opt = provinces.find(p => String(p.code) === e.target.value);
                      setForm(prev => ({
                        ...prev,
                        province: e.target.value,
                        provinceName: opt?.name || "",
                        district: "", districtName: "",
                        ward: "",     wardName: "",
                      }));
                      setErrors(prev => ({ ...prev, province: "" }));
                    }}
                    className={selectCls("province")}
                  >
                    <option value="">-- Chọn tỉnh/thành --</option>
                    {provinces.map(p => (
                      <option key={p.code} value={p.code}>{p.name}</option>
                    ))}
                  </select>
                  {errors.province && <p className="text-xs text-red-500 mt-1">{errors.province}</p>}
                </div>

                {/* Quận/Huyện */}
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Quận / Huyện <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.district}
                    disabled={!form.province || geoLoading}
                    onChange={e => {
                      const opt = districts.find(d => String(d.code) === e.target.value);
                      setForm(prev => ({
                        ...prev,
                        district: e.target.value,
                        districtName: opt?.name || "",
                        ward: "", wardName: "",
                      }));
                      setErrors(prev => ({ ...prev, district: "" }));
                    }}
                    className={selectCls("district")}
                  >
                    <option value="">-- Chọn quận/huyện --</option>
                    {districts.map(d => (
                      <option key={d.code} value={d.code}>{d.name}</option>
                    ))}
                  </select>
                  {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district}</p>}
                </div>

                {/* Phường/Xã */}
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Phường / Xã <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.ward}
                    disabled={!form.district || geoLoading}
                    onChange={e => {
                      const opt = wards.find(w => String(w.code) === e.target.value);
                      setForm(prev => ({
                        ...prev,
                        ward: e.target.value,
                        wardName: opt?.name || "",
                      }));
                      setErrors(prev => ({ ...prev, ward: "" }));
                    }}
                    className={selectCls("ward")}
                  >
                    <option value="">-- Chọn phường/xã --</option>
                    {wards.map(w => (
                      <option key={w.code} value={w.code}>{w.name}</option>
                    ))}
                  </select>
                  {errors.ward && <p className="text-xs text-red-500 mt-1">{errors.ward}</p>}
                </div>

                {/* Địa chỉ cụ thể */}
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Số nhà, tên đường <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={e => set("street", e.target.value)}
                    placeholder="123 Nguyễn Huệ"
                    className={inputCls("street")}
                  />
                  {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
                </div>

                {/* Ghi chú */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Ghi chú đơn hàng <span className="text-[#9CA3AF] font-normal">(tuỳ chọn)</span>
                  </label>
                  <textarea
                    value={form.note}
                    onChange={e => set("note", e.target.value)}
                    placeholder="Giao buổi chiều, gọi trước khi giao..."
                    rows={2}
                    className="w-full px-4 py-2.5 text-sm border-2 border-[#E5E7EB] rounded-xl outline-none focus:border-[#B7102A] transition bg-white resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Phương thức thanh toán */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0]">
              <h2 className="text-base font-bold text-[#1C1B1B] mb-4 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B7102A" strokeWidth="2.5">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
                Phương thức thanh toán
              </h2>

              <label className="flex items-center gap-3 p-4 border-2 border-[#B7102A] bg-[#FFF8F9] rounded-xl cursor-pointer">
                <div className="w-5 h-5 rounded-full border-2 border-[#B7102A] flex items-center justify-center flex-shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#B7102A]" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#F0FDF4] rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2">
                      <line x1="12" y1="1" x2="12" y2="23"/>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1C1B1B]">Thanh toán khi nhận hàng (COD)</p>
                    <p className="text-xs text-[#6B7280]">Thanh toán bằng tiền mặt khi nhận được hàng</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* ── CỘT PHẢI: Tóm tắt đơn hàng ── */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0F0F0] sticky top-20">
              <h2 className="text-base font-bold text-[#1C1B1B] mb-4">
                Đơn hàng ({items.length} sản phẩm)
              </h2>

              {/* Danh sách sản phẩm */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4">
                {items.map((item: any) => (
                  <div key={item._id} className="flex gap-3">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F5F5F5] flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#1C1B1B] line-clamp-2 leading-snug">{item.name}</p>
                      <p className="text-[11px] text-[#9CA3AF]">Size: {item.size}{item.color && ` · ${item.color}`}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-[#6B7280]">x{item.quantity}</span>
                        <span className="text-xs font-bold text-[#B7102A]">
                          {formatPrice((item.discountPrice ?? item.price) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tổng tiền */}
              <div className="border-t border-[#F0F0F0] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#374151]">
                  <span>Tạm tính</span>
                  <span className="font-semibold">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-[#374151]">
                  <span>Phí vận chuyển</span>
                  <span className="font-semibold">{formatPrice(SHIPPING_FEE)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F0F0F0]">
                  <span className="font-bold text-[#1C1B1B]">Tổng cộng</span>
                  <span className="font-bold text-[#B7102A] text-lg">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              {/* Nút đặt hàng */}
              <button
                id="checkout-submit-btn"
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full mt-5 py-3.5 bg-[#B7102A] text-white font-bold text-sm rounded-xl hover:bg-[#9a0d23] transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    Đặt hàng ngay
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#9CA3AF] mt-3">
                🔒 Thông tin của bạn được bảo mật an toàn
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
