import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowUpDown,
  Heart,
  ChevronLeft,
  ChevronRight,
  Building2,
  Sprout,
  ArrowRight,
  CheckCircle2,
  Gauge,
} from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import ScrollReveal from "../components/ScrollReveal.jsx";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [buyingId, setBuyingId] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const ITEMS_PER_PAGE = 16;
  const catalogRef = useRef(null);

  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    if (user) {
      axiosClient
        .get("/auth/wishlist")
        .then((r) => setWishlistIds((r.data || []).map((p) => p._id)))
        .catch(() => {});
    } else {
      setWishlistIds([]);
    }
  }, [user]);

  useEffect(() => {
    axiosClient.get("/categories").then((res) => setCategories(res.data || []));
  }, []);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, search, sortBy]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append("page", String(page));
        params.append("limit", String(ITEMS_PER_PAGE));
        if (selectedCategory) params.append("category", selectedCategory);
        if (search.trim()) params.append("search", search.trim());
        if (sortBy) params.append("sort", sortBy);

        const res = await axiosClient.get(`/products?${params.toString()}`);
        setProducts(res.data?.products || []);
        const pData = res.data?.pagination || {};
        const totalCount = Number(pData.total ?? pData.totalProducts ?? res.data?.total ?? 0);
        const computedPages = Number(
          pData.pages ?? pData.totalPages ?? (totalCount > 0 ? Math.ceil(totalCount / ITEMS_PER_PAGE) : 1)
        );
        setPagination({ total: totalCount, page: Number(pData.page || page), pages: computedPages });
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchProducts, search.trim() ? 220 : 0);
    return () => clearTimeout(timer);
  }, [selectedCategory, search, sortBy, page]);

  const scrollToCatalog = () => {
    if (catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.pages || newPage === page) return;
    setPage(newPage);
    scrollToCatalog();
  };

  const handleDivisionSelect = (keyword) => {
    const match = categories.find((c) => c.slug?.includes(keyword) || c.name?.toLowerCase().includes(keyword));
    setSelectedCategory(match ? match._id : "");
    scrollToCatalog();
  };

  const handleToggleWish = async (e, productId) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    const r = await axiosClient.post(`/auth/wishlist/${productId}`);
    setWishlistIds((r.data || []).map((p) => p._id));
  };

  const handleQuickAdd = async (productId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    setAddingId(productId);
    try {
      await addToCart(productId, 1);
    } catch (err) {
      alert(err.message);
    } finally {
      setAddingId(null);
    }
  };

  const handleDirectBuy = async (productId) => {
    if (!user) {
      navigate("/login");
      return;
    }
    setBuyingId(productId);
    try {
      await addToCart(productId, 1);
      navigate(`/cart?buyNow=${productId}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setBuyingId(null);
    }
  };

  const startItem = pagination.total === 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(page * ITEMS_PER_PAGE, pagination.total);

  return (
    <div className="overflow-x-clip">
      {/* FLAGSHIP HERO SECTION */}
      <section className="relative bg-slate-950 bg-arch-grid text-white border-b border-slate-800/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{siteConfig.hero.badge}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.12]">
                Strong{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                  Foundations
                </span>{" "}
                & Healthy{" "}
                <span className="bg-gradient-to-r from-amber-300 to-emerald-400 bg-clip-text text-transparent">
                  Harvests
                </span>{" "}
                — Delivered Direct.
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                {siteConfig.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 font-semibold text-sm text-white shadow-lg shadow-emerald-900/50 transition"
                >
                  <span>{siteConfig.hero.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                {/* {!user && (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/8 hover:bg-white/14 font-semibold text-sm text-white border border-white/15 transition"
                  >
                    Create Wholesale Account
                  </Link>
                )} */}
              </div>

              {/* Metrics Strip */}
              <div className="pt-5 grid grid-cols-3 gap-4 max-w-lg border-t border-white/10">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">80+</p>
                  <p className="text-xs text-slate-400 mt-0.5">Verified SKUs</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-400">100%</p>
                  <p className="text-xs text-slate-400 mt-0.5">Lab & Grade Certified</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-400">24h</p>
                  <p className="text-xs text-slate-400 mt-0.5">Direct Site Dispatch</p>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl p-2 bg-gradient-to-br from-emerald-500/30 via-white/10 to-amber-500/25 shadow-2xl animate-float-slow">
                <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-slate-900">
                  <img
                    src={siteConfig.hero.bannerImage}
                    alt={siteConfig.brandName}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                  {/* Floating Glass Overlay Card */}
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 glass-dark-card rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                        <Gauge className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Dual-Division Supply Chain</p>
                        <p className="text-[11px] text-slate-300">OPC Cement, Rebar & Crop Protection</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                      Live Stock
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST & LOGISTICS PILLARS */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ScrollReveal delay={0} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">100% Genuine & Sealed</h3>
              <p className="text-[11px] text-slate-500">Factory-direct cement, steel & agro-chemicals</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Free Delivery Above {siteConfig.currency} {siteConfig.commerce.freeShippingThreshold.toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-500">Direct trolley & cargo dispatch to your site</p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={160} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">Flexible Digital & COD Payments</h3>
              <p className="text-[11px] text-slate-500">Supports {siteConfig.commerce.paymentMethods.join(", ")}</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* DUAL-DIVISION SPOTLIGHT CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ScrollReveal delay={0}>
            <div
              onClick={() => handleDivisionSelect("cement")}
              className="group cursor-pointer relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white border border-slate-700/80 hover:border-amber-400/50 transition shadow-sm hover:shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    <Building2 className="w-3.5 h-3.5" /> Division 01
                  </span>
                  <h3 className="font-display text-xl font-bold">Building & Structural Materials</h3>
                  <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
                    OPC Grade-53 Cement, Amreli & Mughal Grade-60 Steel Rebar, Awwal Bricks, and Sargodha Crush.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-white/10 group-hover:bg-amber-500 group-hover:text-slate-950 flex items-center justify-center transition shrink-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <div
              onClick={() => handleDivisionSelect("insecticides")}
              className="group cursor-pointer relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 to-emerald-900 p-6 text-white border border-emerald-800/80 hover:border-emerald-400/50 transition shadow-sm hover:shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    <Sprout className="w-3.5 h-3.5" /> Division 02
                  </span>
                  <h3 className="font-display text-xl font-bold">Crop Protection & Fertilizers</h3>
                  <p className="text-xs text-emerald-100/80 max-w-sm leading-relaxed">
                    Syngenta, Bayer & FMC Insecticides, Systemic Fungicides, Herbicides, Urea & DAP Fertilizers.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-white/10 group-hover:bg-emerald-400 group-hover:text-slate-950 flex items-center justify-center transition shrink-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section id="catalog" ref={catalogRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 scroll-mt-16">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Live Inventory</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Product Catalog
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {pagination.total > 0
                ? `Showing ${startItem}–${endItem} of ${pagination.total} verified products`
                : `Browse ${siteConfig.brandName} products by category or keyword`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cement, steel, Syngenta..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm shadow-2xs focus:outline-none focus:border-primary focus:ring-2 focus:ring-emerald-500/15 transition"
              />
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-48 pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 shadow-2xs focus:outline-none focus:border-primary transition"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </ScrollReveal>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-7">
          <button
            onClick={() => setSelectedCategory("")}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              selectedCategory === ""
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white border border-slate-200/90 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setSelectedCategory(cat._id)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === cat._id
                  ? "bg-primary text-white shadow-sm shadow-emerald-700/20"
                  : "bg-white border border-slate-200/90 text-slate-600 hover:border-emerald-300 hover:text-primary"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200/80 h-88 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 font-medium">No products matched your current filter.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product, idx) => {
                const hasDiscount =
                  product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;
                const displayPrice = hasDiscount ? product.discountPrice : product.price;
                const outOfStock = product.stock <= 0;
                const discountPct = hasDiscount
                  ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
                  : 0;

                return (
                  <ScrollReveal
                    key={product._id}
                    delay={(idx % 4) * 55}
                    className="group product-card-pro bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <Link
                        to={`/product/${product.slug}`}
                        className="block relative aspect-[4/3] bg-slate-100 overflow-hidden"
                      >
                        <img
                          src={
                            product.images?.[0] ||
                            "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600"
                          }
                          alt={product.title}
                          loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-108 transition duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />

                        <button
                          type="button"
                          onClick={(e) => handleToggleWish(e, product._id)}
                          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm text-slate-600 hover:scale-110 transition z-10"
                          title="Save to Wishlist"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              wishlistIds.includes(product._id) ? "fill-rose-500 text-rose-500" : ""
                            }`}
                          />
                        </button>

                        {hasDiscount && (
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-xs">
                            {discountPct > 0 ? `-${discountPct}% OFF` : "SALE"}
                          </span>
                        )}
                      </Link>

                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary truncate">
                            {product.category?.name || "General"}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {product.sku}
                          </span>
                        </div>

                        <Link
                          to={`/product/${product.slug}`}
                          className="block font-display font-bold text-slate-900 mt-1 line-clamp-1 group-hover:text-primary transition"
                        >
                          {product.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>

                        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-baseline gap-2">
                          <span className="font-display text-lg font-extrabold text-slate-900">
                            {siteConfig.currency} {displayPrice.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400">/ {product.unit}</span>
                          {hasDiscount && (
                            <span className="text-xs text-slate-400 line-through ml-auto">
                              {product.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Dual Action Buttons: Add to Cart + Direct Buy Now */}
                    <div className="p-4 pt-0">
                      {outOfStock ? (
                        <button
                          disabled
                          className="w-full py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
                        >
                          Out of Stock
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product._id)}
                            disabled={addingId === product._id || buyingId === product._id}
                            className="py-2.5 px-2.5 rounded-xl border border-emerald-700/30 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-100/80 disabled:opacity-50 text-xs font-bold transition flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                            <span>{addingId === product._id ? "Adding..." : "Add to Cart"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDirectBuy(product._id)}
                            disabled={buyingId === product._id || addingId === product._id}
                            className="py-2.5 px-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-700/20"
                          >
                            <Zap className="w-3.5 h-3.5 shrink-0" />
                            <span>{buyingId === product._id ? "Wait..." : "Buy Now"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* Pagination Bar */}
            {pagination.pages > 1 && (
              <ScrollReveal className="mt-12 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-slate-500">
                  Page <span className="font-bold text-slate-900">{page}</span> of{" "}
                  <span className="font-bold text-slate-900">{pagination.pages}</span> ({pagination.total} verified items)
                </p>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  {Array.from({ length: pagination.pages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 rounded-xl text-xs sm:text-sm font-bold transition ${
                        pageNum === page
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-primary"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= pagination.pages}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </ScrollReveal>
            )}
          </>
        )}
      </section>
    </div>
  );
}