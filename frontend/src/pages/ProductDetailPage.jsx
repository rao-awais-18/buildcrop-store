import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft, CheckCircle2, XCircle, Star, Send, Heart } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false); const [isWishlisted, setIsWishlisted] = useState(false);

  // Reviews State
  const [reviewsData, setReviewsData] = useState({ reviews: [], avgRating: 0, total: 0 });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchReviews = async (productId) => {
    try {
      const res = await axiosClient.get(`/reviews/product/${productId}`);
      setReviewsData(res.data || { reviews: [], avgRating: 0, total: 0 });
    } catch {
      // Ignore if none
    }
  };

  useEffect(() => {
    setLoading(true);
    setQty(1);
    axiosClient
      .get(`/products/${slug}`)
      .then((res) => {
        const prod = res.data;
        setProduct(prod);
        setSelectedImage(prod.images?.[0] || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800");
        fetchReviews(prod._id); if (user) { axiosClient.get("/auth/wishlist").then((wRes) => setIsWishlisted((wRes.data || []).some((w) => w._id === prod._id))).catch(() => {}); }

        if (prod.category?._id) {
          axiosClient
            .get(`/products?category=${prod.category._id}&limit=5`)
            .then((relRes) => {
              const filtered = (relRes.data?.products || []).filter((p) => p._id !== prod._id).slice(0, 4);
              setRelatedProducts(filtered);
            })
            .catch(() => setRelatedProducts([]));
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleBuyNowDetail = async () => { if (!user) { navigate("/login"); return; } setAdding(true); try { await addToCart(product._id, quantity); navigate(`/cart?buyNow=${product._id}`); } catch (err) { alert(err.message); } finally { setAdding(false); } }; const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      setAdding(true);
      await addToCart(product._id, qty);
      navigate("/cart");
    } catch (err) {
      alert(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      await axiosClient.post(`/reviews/product/${product._id}`, { rating, comment });
      setComment("");
      await fetchReviews(product._id);
    } catch (err) {
      alert(err.message || "Failed to post review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse">
        <div className="h-96 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-500 text-lg">Product not found.</p>
        <Link to="/" className="mt-4 inline-block text-primary font-semibold">
          ← Back to Store
        </Link>
      </div>
    );
  }

  const hasDiscount =
    product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.discountPrice : product.price;
  const offPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const specsEntries = product.specifications ? Object.entries(product.specifications) : [];
  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800"];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-primary font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </Link>

      {/* Main Product Card with Multi-Image Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
        <div className="space-y-3">
          <div className="aspect-square rounded-xl bg-slate-100 overflow-hidden relative">
            <img
              src={selectedImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {hasDiscount && (
              <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold shadow">
                {offPercent}% OFF
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition ${
                    selectedImage === imgUrl
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {product.category?.name}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {reviewsData.avgRating > 0 ? `${reviewsData.avgRating} (${reviewsData.total} reviews)` : "New Product"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                {siteConfig.currency} {displayPrice.toLocaleString()}
              </span>
              <span className="text-sm text-slate-500">/ {product.unit}</span>
              {hasDiscount && (
                <span className="text-base text-slate-400 line-through">
                  {siteConfig.currency} {product.price.toLocaleString()}
                </span>
              )}
            </div>

            <div className="mt-4">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  <CheckCircle2 className="w-4 h-4" /> In Stock ({product.stock} {product.unit}s available)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 bg-red-50 px-3 py-1 rounded-full">
                  <XCircle className="w-4 h-4" /> Out of Stock
                </span>
              )}
            </div>

            <p className="mt-5 text-slate-600 text-sm leading-relaxed">
              {product.description}
            </p>

            {specsEntries.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Specifications
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                  {specsEntries.map(([key, val]) => (
                    <div key={key} className="bg-slate-50 px-3 py-2 rounded-lg">
                      <dt className="text-xs text-slate-400">{key}</dt>
                      <dd className="font-semibold text-slate-800">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {product.stock > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-4">
              <div className="flex items-center border border-slate-300 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                >
                  −
                </button>
                <span className="px-4 py-2 font-semibold text-slate-900">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-lg bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-sm"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>{adding ? "Adding..." : "Add to Cart & Checkout"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Related Products in {product.category?.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => {
              const relPrice =
                rel.discountPrice && rel.discountPrice > 0 && rel.discountPrice < rel.price
                  ? rel.discountPrice
                  : rel.price;
              return (
                <Link
                  key={rel._id}
                  to={`/product/${rel.slug}`}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={rel.images?.[0] || "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600"}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-3.5">
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-primary">
                      {rel.title}
                    </h3>
                    <p className="text-sm font-extrabold text-primary mt-1">
                      {siteConfig.currency} {relPrice.toLocaleString()}{" "}
                      <span className="text-xs font-normal text-slate-400">/ {rel.unit}</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Customer Ratings & Reviews Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Customer Ratings & Reviews</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified buyer feedback for {product.title}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            <span className="text-lg font-extrabold text-slate-900">
              {reviewsData.avgRating || "0.0"}
            </span>
            <span className="text-xs text-slate-500">/ 5 ({reviewsData.total} reviews)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleReviewSubmit} className="bg-slate-50 rounded-xl p-5 border border-slate-200 h-fit space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Write a Review</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Your Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-6 h-6 transition ${
                        star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Comment</label>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share product quality, delivery experience..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition"
            >
              <Send className="w-4 h-4" />
              <span>{submittingReview ? "Submitting..." : user ? "Post Review" : "Login to Review"}</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {reviewsData.reviews.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm border border-dashed border-slate-200 rounded-xl">
                No reviews yet. Be the first to review this product!
              </div>
            ) : (
              reviewsData.reviews.map((rev) => (
                <div key={rev._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.user?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"}
                        alt={rev.user?.fullName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rev.user?.fullName || "Customer"}</p>
                        <p className="text-[11px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


