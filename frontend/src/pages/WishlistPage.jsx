import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import { useCart } from "../context/CartContext.jsx";

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/auth/wishlist");
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    const res = await axiosClient.post(`/auth/wishlist/${productId}`);
    setItems(res.data || []);
  };

  const handleMoveToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
      await handleRemove(productId);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500"/> My Saved Wishlist
          </h1>
          <p className="text-sm text-slate-500">Products you saved to purchase later</p>
        </div>
        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700">
          {items.length} Saved
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 rounded-xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3"/>
          <h2 className="text-lg font-bold text-slate-800">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 mt-1">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block px-6 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => {
            const unitPrice =
              product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
                ? product.discountPrice
                : product.price;

            return (
              <div
                key={product._id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <Link to={`/product/${product.slug}`} className="block aspect-[4/3] bg-slate-100 overflow-hidden relative">
                    <img
                      src={product.images?.[0] || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600"}
                      alt={product.title}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </Link>
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase text-primary">
                      {product.category?.name || "General"}
                    </span>
                    <Link
                      to={`/product/${product.slug}`}
                      className="block font-bold text-slate-900 mt-1 line-clamp-1 hover:text-primary"
                    >
                      {product.title}
                    </Link>
                    <p className="text-lg font-extrabold text-slate-900 mt-2">
                      {siteConfig.currency} {unitPrice.toLocaleString()}{" "}
                      <span className="text-xs font-normal text-slate-400">/ {product.unit}</span>
                    </p>
                  </div>
                </div>

                <div className="p-3.5 pt-0 flex gap-2">
                  <button
                    onClick={() => handleMoveToCart(product._id)}
                    disabled={product.stock <= 0}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-40 text-white text-xs font-semibold"
                  >
                    <ShoppingCart className="w-3.5 h-3.5"/>
                    {product.stock > 0 ? "Move to Cart" : "Out of Stock"}
                  </button>
                  <button
                    onClick={() => handleRemove(product._id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
