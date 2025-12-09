import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { SellerLoginPage } from "../pages/SellerLoginPage";
import { SellerRegisterPage } from "../pages/SellerRegisterPage";
import { ProductsPage } from "../pages/ProductsPage";
import { CartPage } from "../pages/CartPage";
import { OrdersPage } from "../pages/OrdersPage";
import { SellerProductsPage } from "../pages/SellerProductsPage";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="page-shell">
      <nav className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="page-container flex items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white shadow-sm">
              S
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-slate-900">Shoppy</p>
              {/* <p className="text-xs text-slate-500">oYour simple ecommerce dem</p> */}
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/" className="nav-link">
              Home
            </Link>
            <Link to="/products" className="nav-link">
              Products
            </Link>
            {user && (
              <>
                <Link to="/cart" className="nav-link">
                  Cart
                </Link>
                <Link to="/orders" className="nav-link">
                  Orders
                </Link>
              </>
            )}
            {user?.role === "seller" && (
              <Link to="/seller/products" className="nav-link">
                Seller Products
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden text-right text-xs sm:block">
                  <div className="font-medium text-slate-800">{user.email}</div>
                  <div className="text-slate-500 capitalize">{user.role}</div>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    navigate("/");
                  }}
                  className="btn-outline"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <Link to="/login" className="nav-link">
                  Login
                </Link>
                <Link to="/register" className="nav-link">
                  Register
                </Link>
                <Link to="/seller/login" className="nav-link">
                  Seller Login
                </Link>
                <Link to="/seller/register" className="nav-link">
                  Seller Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="page-container">{children}</main>

      {/* <footer className="border-t bg-white/70">
        <div className="page-container flex flex-col items-center justify-between gap-2 py-4 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} Shoppy. Demo storefront.</span>
          <span>Built with Django &amp; React.</span>
        </div>
      </footer> */}
    </div>
  );
};

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const SellerRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== "seller") return <Navigate to="/seller/login" replace />;
  return children;
};

export const Router = () => (
  <BrowserRouter>
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/seller/login" element={<SellerLoginPage />} />
        <Route path="/seller/register" element={<SellerRegisterPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route
          path="/cart"
          element={
            <PrivateRoute>
              <CartPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <PrivateRoute>
              <OrdersPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/seller/products"
          element={
            <SellerRoute>
              <SellerProductsPage />
            </SellerRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  </BrowserRouter>
);
