import { useState, useCallback, useEffect } from "react";

import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import useEmblaCarousel from "embla-carousel-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SET_CART, OPEN_DRAWER } from "@/action/type";
import {
  getProductBySlug,
  getSimilarProducts,
  formatPrice,
  type Product,
} from "@/data/mockProducts";

const API_CART = "http://localhost:8888/api/cart/add";



/* ─── Star Rating ──────────────────────────────── */
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg
          key={s}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={s <= Math.round(rating) ? "#F59E0B" : "none"}
          stroke="#F59E0B"
          strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

/* ─── Image Swiper ─────────────────────────────── */
function ImageSwiper({ images, name }: { images: string[]; name: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [current, setCurrent] = useState(0);

  const scrollTo = useCallback(
    (idx: number) => {
      emblaApi?.scrollTo(idx);
      setCurrent(idx);
    },
    [emblaApi]
  );

  const prev = useCallback(() => {
    const next = (current - 1 + images.length) % images.length;
    scrollTo(next);
  }, [current, images.length, scrollTo]);

  const next = useCallback(() => {
    const next = (current + 1) % images.length;
    scrollTo(next);
  }, [current, images.length, scrollTo]);

  return (
    <div className="flex flex-col gap-4">
      {/* Main carousel */}
      <div className="relative overflow-hidden rounded-2xl bg-[#F5F5F5] aspect-square">
        <div ref={emblaRef} className="overflow-hidden h-full">
          <div className="flex h-full">
            {images.map((src, i) => (
              <div key={i} className="flex-[0_0_100%] min-w-0 h-full">
                <img
                  src={src}
                  alt={`${name} - ảnh ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow hover:bg-white transition"
              aria-label="Ảnh trước"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow hover:bg-white transition"
              aria-label="Ảnh tiếp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </>
        )}

        {/* Counter badge */}
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            {current + 1}/{images.length}
          </span>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => scrollTo(i)}
              className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${current === i ? "border-[#B7102A]" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              aria-label={`Xem ảnh ${i + 1}`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Product Card (Similar) ───────────────────── */
function ProductCard({ product }: { product: Product }) {
  const discount =
    product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-[#F0F0F0]"
    >
      <div className="relative aspect-square overflow-hidden bg-[#F5F5F5]">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-[#B7102A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-[#1C1B1B] text-xs font-bold px-3 py-1 rounded-full">Hết hàng</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-[10px] text-[#B7102A] font-semibold uppercase tracking-wider mb-0.5">
          {product.category}
        </p>
        <h3 className="text-sm font-bold text-[#1C1B1B] leading-snug line-clamp-2 mb-2">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mb-2">
          <Stars rating={product.averageRating} />
          <span className="text-[10px] text-[#6B7280]">({product.totalReviews})</span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-[#1C1B1B]">
            {formatPrice(product.discountPrice ?? product.price)}
          </span>
          {product.discountPrice && (
            <span className="text-xs text-[#9CA3AF] line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ─── Main Product Detail Page ─────────────────── */
export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s: any) => s.auth.isAuthenticated);

  // ── State ───────────────────────────────────────
  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartError, setCartError] = useState("");

  // ── Fetch product từ API thật (có _id MongoDB thực) ─
  useEffect(() => {
    if (!slug) return;
    setPageLoading(true);
    setProduct(null);
    setSimilar([]);

    fetch(`http://localhost:8888/api/products/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("not found");
        return r.json();
      })
      .then((data) => {
        setProduct(data.product);
        setSimilar(data.similar ?? []);
      })
      .catch(() => {
        // Fallback: dùng mock data khi backend offline
        const mock = getProductBySlug(slug);
        setProduct(mock);
        setSimilar(mock ? getSimilarProducts(mock) : []);
      })
      .finally(() => setPageLoading(false));
  }, [slug]);

  // ── Loading state ───────────────────────────────
  if (pageLoading) {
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


  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <p className="text-2xl font-bold text-[#1C1B1B]">Không tìm thấy sản phẩm</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-[#B7102A] text-white rounded-full font-bold"
          >
            Về trang chủ
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const finalPrice = product.discountPrice ?? product.price;
  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const stockStatus =
    product.stock === 0
      ? { label: "Hết hàng", color: "text-red-500 bg-red-50" }
      : product.stock <= 10
        ? { label: `Còn ${product.stock} sản phẩm`, color: "text-orange-500 bg-orange-50" }
        : { label: `Còn hàng (${product.stock})`, color: "text-green-600 bg-green-50" };

  const handleAddToCart = async (openDrawer = true) => {
    if (!selectedSize) { setCartError("Vui lòng chọn size!"); return; }
    setCartError("");

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(API_CART, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product!._id,
          size: selectedSize,
          color: selectedColor ?? "",
          quantity,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        dispatch({ type: SET_CART, payload: data });
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
        if (openDrawer) dispatch({ type: OPEN_DRAWER });
      } else {
        const err = await res.json();
        setCartError(err.message || "Lỗi thêm vào giỏ");
      }
    } catch {
      setCartError("Không thể kết nối server. Vui lòng thử lại.");
    }
  };


  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-4 md:px-6 py-6 md:py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-[#B7102A] transition-colors">Trang chủ</Link>
          <span>/</span>
          <Link to="/san-pham" className="hover:text-[#B7102A] transition-colors">Sản phẩm</Link>
          <span>/</span>
          <Link
            to={`/danh-muc/${product.category}`}
            className="hover:text-[#B7102A] transition-colors"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#1C1B1B] font-medium line-clamp-1">{product.name}</span>
        </nav>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* LEFT: Image swiper */}
          <ImageSwiper images={product.images} name={product.name} />

          {/* RIGHT: Info */}
          <div className="flex flex-col gap-5">
            {/* Category + Brand badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/danh-muc/${product.category}`}
                className="inline-flex items-center gap-1 px-3 py-1 bg-[#FFF0F3] text-[#B7102A] text-xs font-bold rounded-full border border-[#FFD6DC] hover:bg-[#FFE4E9] transition-colors"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                {product.category}
              </Link>
              <span className="px-3 py-1 bg-[#F3F4F6] text-[#6B7280] text-xs font-semibold rounded-full">
                {product.brand}
              </span>
              {product.isFeatured && (
                <span className="px-3 py-1 bg-amber-50 text-amber-600 text-xs font-bold rounded-full border border-amber-200">
                  ⭐ Nổi bật
                </span>
              )}
            </div>

            {/* Name */}
            <h1 className="text-2xl md:text-3xl font-bold text-[#1C1B1B] leading-tight">
              {product.name}
            </h1>

            {/* Rating + Sold */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Stars rating={product.averageRating} />
                <span className="text-sm font-bold text-[#1C1B1B]">{product.averageRating}</span>
                <span className="text-sm text-[#6B7280]">({product.totalReviews} đánh giá)</span>
              </div>
              <span className="text-sm text-[#6B7280]">•</span>
              <div className="flex items-center gap-1 text-sm text-[#6B7280]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
                </svg>
                <span>Đã bán <strong className="text-[#1C1B1B]">{product.sold.toLocaleString()}</strong></span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#B7102A]">{formatPrice(finalPrice)}</span>
              {product.discountPrice && (
                <>
                  <span className="text-lg text-[#9CA3AF] line-through">{formatPrice(product.price)}</span>
                  <span className="px-2 py-0.5 bg-[#B7102A] text-white text-xs font-bold rounded-full">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            {/* Stock status */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold w-fit ${stockStatus.color}`}>
              <span className={`w-2 h-2 rounded-full ${product.stock === 0 ? "bg-red-400" : product.stock <= 10 ? "bg-orange-400" : "bg-green-500"}`} />
              {stockStatus.label}
            </div>

            {/* Colors */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-[#1C1B1B] mb-2">
                  Màu sắc:{" "}
                  {selectedColor && <span className="font-normal text-[#6B7280]">{selectedColor}</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 text-xs rounded-lg border-2 font-medium transition ${selectedColor === color
                          ? "border-[#B7102A] bg-[#FFF0F3] text-[#B7102A]"
                          : "border-[#E5E7EB] text-[#374151] hover:border-[#B7102A]"
                        }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-[#1C1B1B]">
                  Size:{" "}
                  {selectedSize && <span className="font-normal text-[#6B7280]">EU {selectedSize}</span>}
                </p>
                <button className="text-xs text-[#B7102A] underline font-medium">Bảng size</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    disabled={product.stock === 0}
                    className={`w-12 h-10 text-sm rounded-lg border-2 font-bold transition ${selectedSize === size
                        ? "border-[#B7102A] bg-[#B7102A] text-white"
                        : product.stock === 0
                          ? "border-[#E5E7EB] text-[#D1D5DB] cursor-not-allowed"
                          : "border-[#E5E7EB] text-[#374151] hover:border-[#B7102A]"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + CTA */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Quantity */}
              <div className="flex items-center border-2 border-[#E5E7EB] rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-[#1C1B1B] hover:bg-[#F5F5F5] transition"
                  aria-label="Giảm"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /></svg>
                </button>
                <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={product.stock === 0}
                  className="w-10 h-10 flex items-center justify-center text-[#1C1B1B] hover:bg-[#F5F5F5] transition disabled:opacity-40"
                  aria-label="Tăng"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                </button>
              </div>

              {/* Add to cart */}
              <button
                id="product-add-to-cart"
                onClick={() => handleAddToCart()}

                disabled={product.stock === 0}
                className={`flex-1 min-w-[160px] h-10 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 ${product.stock === 0
                    ? "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
                    : addedToCart
                      ? "bg-green-500 text-white"
                      : "bg-[#1C1B1B] text-white hover:bg-[#B7102A]"
                  }`}
              >
                {addedToCart ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    Đã thêm!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></svg>
                    Thêm vào giỏ
                  </>
                )}
              </button>

              {/* Buy now */}
              <button
                id="product-buy-now"
                onClick={async () => {
                  await handleAddToCart(false);
                  if (selectedSize && isAuthenticated) navigate("/gio-hang");
                }}
                disabled={product.stock === 0}
                className="h-10 px-5 rounded-xl font-bold text-sm bg-[#B7102A] text-white hover:bg-[#9a0d23] transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Mua ngay
              </button>
            </div>

            {/* Cart error */}
            {cartError && (
              <p className="text-sm text-red-500 font-medium">{cartError}</p>
            )}

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#F0F0F0]">
                <span className="text-xs text-[#6B7280] font-medium">Tags:</span>
                {product.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 bg-[#F3F4F6] text-[#6B7280] rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <section className="bg-white rounded-2xl p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#1C1B1B] mb-3">Mô tả sản phẩm</h2>
          <p className="text-[#374151] leading-relaxed text-sm">{product.description}</p>
        </section>

        {/* Similar products */}
        {similar.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#1C1B1B]">
                Sản phẩm tương tự
                <span className="ml-2 text-sm font-normal text-[#6B7280]">— {product.category}</span>
              </h2>
              <Link
                to={`/danh-muc/${product.category}`}
                className="text-sm text-[#B7102A] font-semibold hover:underline"
              >
                Xem tất cả →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {similar.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
