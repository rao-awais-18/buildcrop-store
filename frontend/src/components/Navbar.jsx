import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Heart, Package, LayoutDashboard, LogOut, User, Sparkles } from "lucide-react";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const cartCount = (cart?.items || []).reduce((sum, item) => sum + (item.quantity || 1), 0);
  const isStaffOrAdmin = user?.role === "admin" || user?.role === "staff";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 shadow-xs">
      {/* Top Promo & Trust Strip */}
      <div className="bg-slate-950 text-slate-200 text-[11px] sm:text-xs py-1.5 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Wholesale & Retail Portal • Free Delivery Above{" "}
              <strong className="text-white">
                {siteConfig.currency} {siteConfig.commerce.freeShippingThreshold.toLocaleString()}
              </strong>
            </span>
          </p>
          <span className="hidden md:inline text-emerald-400 font-medium">
            24/7 Dispatch • Sahiwal & Bahawalnagar
          </span>
        </div>
      </div>

      {/* Main Glassmorphic Navigation */}
      <nav className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white font-display font-extrabold text-lg flex items-center justify-center shadow-md shadow-emerald-700/20 group-hover:scale-105 transition">
              {siteConfig.brandName.charAt(0)}
            </div>
            <div>
              <span className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-slate-900 block leading-none whitespace-nowrap">
                {siteConfig.brandName}
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5 truncate max-w-[200px]">
                {siteConfig.tagline}
              </span>
            </div>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <NavLink
              to="/"
              end className={({ isActive }) => `hidden sm:inline-flex px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-primary hover:bg-emerald-50/70 transition ${isActive ? "bg-emerald-50 text-emerald-700 font-bold" : "text-slate-700 hover:bg-slate-100"}`}
            >
              Store
            </NavLink>

            {user ? (
              <>
                <NavLink
                  to="/my-orders"
                  className={({ isActive }) => `inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 hover:text-primary hover:bg-emerald-50/70 transition ${isActive ? "bg-emerald-50 text-emerald-700 font-bold" : "text-slate-700 hover:bg-slate-100"}`}
                >
                  <Package className="w-4 h-4 text-slate-500" />
                  <span className="hidden md:inline">Orders</span>
                </NavLink>

                {isStaffOrAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-xs transition"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Admin</span>
                  </Link>
                )}

                <Link
                  to="/wishlist"
                  title="Saved Wishlist"
                  className="p-2 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <Heart className="w-5 h-5" />
                </Link>

                <Link
                  to="/cart"
                  title="Shopping Cart"
                  className="relative p-2 rounded-lg text-slate-700 hover:text-primary hover:bg-emerald-50 transition"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                      {cartCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/profile"
                  className="hidden sm:inline-flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-slate-200 bg-white/80 hover:border-emerald-300 transition"
                >
                  <img
                    src={user.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"}
                    alt={user.fullName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-xs font-semibold text-slate-700 max-w-[90px] truncate">
                    {user.fullName.split(" ")[0]}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold bg-primary hover:bg-primary-dark text-white shadow-sm shadow-emerald-700/20 transition whitespace-nowrap"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}