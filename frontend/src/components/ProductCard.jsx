import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, CheckCircle2, AlertCircle } from "lucide-react";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? product.discountPrice : product.price;
  const specsEntries = product.specifications
    ? Object.entries(product.specifications).slice(0, 2)
    : [];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await addToCart(product._id, 1);
      alert(`${product.title} added to cart!`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col justify-between"
    >
      <div>
        <div className="relative h-48 bg-slate-100 overflow-hidden">
          <img
            src={
              product.images?.[0] ||
              "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600"
            }
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          {hasDiscount && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-accent text-white text-xs font-bold shadow-sm">
              SALE
            </span>
          )}
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 text-white text-[11px]">
            {product.category?.name}
          </span>
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-slate-900 line-clamp-1 group-hover:text-primary transition">
            {product.title}
          </h3>

          {/* Dynamic Specifications Pills (Works for any business!) */}
          {specsEntries.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {specsEntries.map(([key, val]) => (
                <span
                  key={key}
                  className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium"
                >
                  {key}: {val}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-slate-900">
              {siteConfig.currency} {displayPrice.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">/ {product.unit}</span>
          </div>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">
              {siteConfig.currency} {product.price.toLocaleString()}
            </span>
          )}
          <div className="mt-1 flex items-center gap-1 text-[11px]">
            {product.stock > 0 ? (
              <span className="text-emerald-600 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3" /> In Stock ({product.stock})
              </span>
            ) : (
              <span className="text-red-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3 h-3" /> Out of Stock
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleAdd}
          disabled={product.stock <= 0}
          className="p-2.5 rounded-lg bg-primary hover:bg-primary-dark disabled:bg-slate-300 text-white transition shadow-sm"
          title="Add to Cart"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>
    </Link>
  );
}
