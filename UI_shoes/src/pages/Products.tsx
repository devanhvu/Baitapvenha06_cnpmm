import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CATEGORIES, formatPrice, type Product } from "@/data/mockProducts";

// ─── Hằng số ────────────────────────────────────────────
const API_BASE = "http://localhost:8888/api/products";
const PAGE_SIZE = 10;

// ─── Stars ──────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg
          key={s}
          width="12"
          height="12"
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

// ─── Product Card ────────────────────────────────────────
function ProductCard({ product }: { product: Product }) {
  const discount = product.discountPrice
    ? Math.round(
      ((product.price - product.discountPrice) / product.price) * 100
    )
    : 0;

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-[#F0F0F0] hover:-translate-y-1"
    >
      <div className="relative aspect-square overflow-hidden bg-[#F5F5F5]">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-[#B7102A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        {product.isFeatured && (
          <span className="absolute top-2 right-2 bg-amber-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            ⭐
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-[#1C1B1B] text-xs font-bold px-3 py-1 rounded-full">
              Hết hàng
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-[10px] text-[#B7102A] font-bold uppercase tracking-widest mb-1">
          {product.category} · {product.brand}
        </p>
        <h3 className="text-sm font-bold text-[#1C1B1B] leading-snug line-clamp-2 mb-2 group-hover:text-[#B7102A] transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <Stars rating={product.averageRating} />
          <span className="text-[11px] text-[#6B7280]">
            {product.averageRating} ({product.totalReviews})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-[#1C1B1B]">
              {formatPrice(product.discountPrice ?? product.price)}
            </span>
            {product.discountPrice && (
              <span className="block text-xs text-[#9CA3AF] line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#6B7280]">
            Đã bán {product.sold}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Skeleton Card ───────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#F0F0F0] animate-pulse">
      <div className="aspect-square bg-[#E5E7EB]" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-[#E5E7EB] rounded w-1/3" />
        <div className="h-4 bg-[#E5E7EB] rounded w-3/4" />
        <div className="h-3 bg-[#E5E7EB] rounded w-1/2" />
        <div className="h-5 bg-[#E5E7EB] rounded w-2/5" />
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function ProductsPage() {
  const { category: paramCategory } = useParams<{ category?: string }>();

  const [activeCategory, setActiveCategory] = useState(
    paramCategory ?? "Tất cả"
  );
  const [sortBy, setSortBy] = useState("newest");

  // Infinite scroll state
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  // Ref để observe sentinel element (phần tử cuối trang)
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Chuyển sort sang param backend
  const sortParam = useMemo(() => {
    switch (sortBy) {
      case "price-asc": return "price_asc";
      case "price-desc": return "price_desc";
      case "bestseller": return "sold";
      case "rating": return "rating";
      default: return "newest";
    }
  }, [sortBy]);

  // Fetch products từ API
  const fetchProducts = useCallback(
    async (pageNum: number, reset = false) => {
      if (loading) return;
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: String(PAGE_SIZE),
          sort: sortParam,
        });
        if (activeCategory !== "Tất cả") params.set("category", activeCategory);

        const res = await fetch(`${API_BASE}?${params}`);

        if (!res.ok) throw new Error("Lỗi tải sản phẩm");

        const data = await res.json();

        setProducts((prev) =>
          reset ? data.products : [...prev, ...data.products]
        );
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
        setPage(pageNum);
      } catch {
        // Fallback sang mock data khi backend chưa có sản phẩm / offline
        const { MOCK_PRODUCTS } = await import("@/data/mockProducts");
        let list =
          activeCategory === "Tất cả"
            ? [...MOCK_PRODUCTS]
            : MOCK_PRODUCTS.filter((p) => p.category === activeCategory);

        // Sort mock data
        switch (sortBy) {
          case "price-asc": list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price)); break;
          case "price-desc": list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price)); break;
          case "bestseller": list.sort((a, b) => b.sold - a.sold); break;
          case "rating": list.sort((a, b) => b.averageRating - a.averageRating); break;
        }

        // Phân trang mock
        const start = (pageNum - 1) * PAGE_SIZE;
        const slice = list.slice(start, start + PAGE_SIZE);

        setProducts((prev) => (reset ? slice : [...prev, ...slice]));
        setTotalPages(Math.ceil(list.length / PAGE_SIZE));
        setTotal(list.length);
        setPage(pageNum);
      } finally {
        setLoading(false);
        setInitialLoading(false);
      }
    },
    [activeCategory, sortParam, sortBy, loading]
  );

  // Reset + load page 1 khi đổi category hoặc sort
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setTotalPages(1);
    setInitialLoading(true);
    // dùng setTimeout để tránh stale closure trên loading state
    const timer = setTimeout(() => {
      fetchProducts(1, true);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, sortBy]);

  // IntersectionObserver — quan sát sentinel để load thêm
  useEffect(() => {
    observerRef.current?.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && page < totalPages) {
          fetchProducts(page + 1);
        }
      },
      { rootMargin: "200px" } // bắt đầu load sớm hơn 200px trước khi chạm đáy
    );

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [loading, page, totalPages, fetchProducts]);

  const hasMore = page < totalPages;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Header />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-4 md:px-6 py-8">
        {/* Breadcrumb + Tiêu đề */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-xs text-[#6B7280] mb-3">
            <Link to="/" className="hover:text-[#B7102A]">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="text-[#1C1B1B] font-medium">Sản phẩm</span>
          </nav>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1B1B]">
                {activeCategory === "Tất cả"
                  ? "Tất cả sản phẩm"
                  : activeCategory}
              </h1>
              <p className="text-sm text-[#6B7280] mt-0.5">
                {initialLoading ? (
                  <span className="inline-block w-16 h-3 bg-[#E5E7EB] rounded animate-pulse" />
                ) : (
                  <>
                    {total} sản phẩm · trang {page}/{totalPages}
                  </>
                )}
              </p>
            </div>
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm border border-[#E5E7EB] rounded-xl px-3 py-2 bg-white text-[#374151] outline-none focus:border-[#B7102A]"
            >
              <option value="newest">Mới nhất</option>
              <option value="bestseller">Bán chạy nhất</option>
              <option value="rating">Đánh giá cao</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
            </select>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeCategory === cat
                ? "bg-[#B7102A] text-white shadow-sm"
                : "bg-white text-[#374151] border border-[#E5E7EB] hover:border-[#B7102A] hover:text-[#B7102A]"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Lỗi */}
        {error && (
          <div className="text-center py-6 text-red-500 text-sm">{error}</div>
        )}

        {/* Grid sản phẩm */}
        {initialLoading ? (
          // Skeleton loading lần đầu
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-[#6B7280]">
            <svg
              className="mx-auto mb-4 opacity-30"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p className="text-lg font-semibold">Không có sản phẩm nào</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}

              {/* Skeleton khi đang load thêm */}
              {loading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonCard key={`sk-${i}`} />
                ))}
            </div>

            {/* Sentinel: IntersectionObserver bắt đây để trigger load thêm */}
            <div ref={sentinelRef} className="h-4 mt-4" />

            {/* Thông báo cuối danh sách */}
            {!hasMore && !loading && products.length > 0 && (
              <div className="text-center py-8">
                <div className="inline-flex items-center gap-2 text-sm text-[#9CA3AF]">
                  <div className="h-px w-12 bg-[#E5E7EB]" />
                  Đã hiển thị tất cả {total} sản phẩm
                  <div className="h-px w-12 bg-[#E5E7EB]" />
                </div>
              </div>
            )}

            {/* Spinner loading thêm */}
            {loading && !initialLoading && (
              <div className="flex justify-center py-6">
                <svg
                  className="animate-spin text-[#B7102A]"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
