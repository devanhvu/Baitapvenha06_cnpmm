import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { createRoot } from "react-dom/client";
import store from "./redux/store";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/Login";
import ProductDetailPage from "./pages/ProductDetail";
import ProductsPage from "./pages/Products";
import CartPage from "./pages/CartPage";
import CartDrawer from "./components/CartDrawer";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";



const queryClient = new QueryClient();

// Guard: nếu chưa đăng nhập thì chuyển về /login
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// Guard: nếu đã đăng nhập thì không cho vào /login nữa
function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

// Guard: chỉ admin mới truy cập được
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useSelector((state: any) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Trang đăng nhập - chỉ hiển thị khi chưa đăng nhập */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* Trang chủ - yêu cầu đăng nhập */}
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Index />
                </PrivateRoute>
              }
            />

            {/* Sản phẩm - public */}
            <Route path="/san-pham" element={<ProductsPage />} />
            <Route path="/danh-muc/:category" element={<ProductsPage />} />
            <Route path="/san-pham/:slug" element={<ProductDetailPage />} />

            {/* Giỏ hàng & Thanh toán */}
            <Route path="/gio-hang" element={<CartPage />} />
            <Route path="/thanh-toan" element={<CheckoutPage />} />

            {/* Đơn hàng - User */}
            <Route path="/don-hang" element={<OrderHistoryPage />} />
            <Route path="/don-hang/:id" element={<OrderDetailPage />} />
            <Route path="/don-hang/thanh-cong/:id" element={<OrderSuccessPage />} />

            {/* Admin */}
            <Route path="/admin/don-hang" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          {/* CartDrawer - toàn cục, hiển thị ở mọi trang */}
          <CartDrawer />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </Provider>
);

createRoot(document.getElementById("root")!).render(<App />);

