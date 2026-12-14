import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, Truck, Copy, Check, ShieldCheck, Tag, X, CheckSquare, Square } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function CartCheckoutPage() {
  const { user } = useAuth();
  const { cart, updateQty, removeItem, fetchCart } = useCart();
  const navigate = useNavigate(); const [searchParams] = useSearchParams(); const buyNowId = searchParams.get("buyNow");

  const items = cart?.items?.filter((i) => i.product) || [];
  const [selectedIds, setSelectedIds] = useState([]);
  const [initializedSelection, setInitializedSelection] = useState(false);

  // Initialize selection once when cart loads, and prune removed IDs
  useEffect(() => {
    const validIds = items.map((i) => i.product._id);
    if (!initializedSelection && validIds.length > 0) { if (buyNowId && validIds.includes(buyNowId)) { setSelectedIds([buyNowId]); setInitializedSelection(true); return; }
      setSelectedIds(validIds);
      setInitializedSelection(true);
    } else {
      setSelectedIds((prev) => prev.filter((id) => validIds.includes(id)));
    }
  }, [cart]);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    postalCode: "",
  });

  useEffect(() => {
    if (user) {
      setShippingAddress((prev) => ({
        fullName: prev.fullName || user.fullName || "",
        phone: prev.phone || user.phone || "",
        street: prev.street || user.defaultAddress?.street || "",
        city: prev.city || user.defaultAddress?.city || "",
        postalCode: prev.postalCode || user.defaultAddress?.postalCode || "",
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState(
    siteConfig.commerce.paymentMethods[0] || "COD"
  );
  const [transactionId, setTransactionId] = useState("");
  const [senderAccount, setSenderAccount] = useState("");
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const selectedItems = items.filter((i) => selectedIds.includes(i.product._id));
  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
      setAppliedCoupon(null);
    } else {
      setSelectedIds(items.map((i) => i.product._id));
    }
  };

  const toggleItemSelection = (productId) => {
    setAppliedCoupon(null);
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const selectedSubtotal = selectedItems.reduce((sum, { product, quantity }) => {
    const unitPrice =
      product.discountPrice && product.discountPrice > 0
        ? product.discountPrice
        : product.price;
    return sum + unitPrice * quantity;
  }, 0);

  const isFreeShipping = selectedSubtotal >= siteConfig.commerce.freeShippingThreshold;
  const shippingFee =
    selectedItems.length === 0 || isFreeShipping ? 0 : siteConfig.commerce.defaultShippingFee;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const grandTotal = Math.max(0, selectedSubtotal - discountAmount + shippingFee);

  const selectedAccount = siteConfig.commerce.paymentAccounts?.[paymentMethod];

  const handleCopyAccount = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim() || selectedItems.length === 0) return;
    setApplyingCoupon(true);
    try {
      const res = await axiosClient.post("/coupons/validate", {
        code: couponInput.trim(),
        itemsSubtotal: selectedSubtotal,
      });
      setAppliedCoupon(res.data);
    } catch (err) {
      alert(err.message || "Invalid coupon code");
      setAppliedCoupon(null);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert("Please select at least one item from your cart to checkout.");
      return;
    }

    setPlacing(true);
    try {
      const formattedNotes =
        paymentMethod !== "COD" && senderAccount
          ? `Sender A/C: ${senderAccount}${notes ? ` | ${notes}` : ""}`
          : notes;

      const orderPayload = {
        items: selectedItems.map((i) => ({
          product: i.product._id,
          quantity: i.quantity,
        })),
        shippingAddress,
        paymentMethod,
        transactionId: paymentMethod === "COD" ? "" : transactionId,
        shippingFee,
        couponCode: appliedCoupon ? appliedCoupon.code : "",
        notes: formattedNotes,
      };

      await axiosClient.post("/orders", orderPayload);
      await fetchCart();
      navigate("/my-orders");
    } catch (err) {
      alert(err.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Your cart is empty</h2>
        <p className="text-sm text-slate-500 mt-1">
          Browse {siteConfig.brandName} products and add items to your cart.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Shopping Cart & Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cart Items List with Select/Deselect All */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-2.5 text-sm text-slate-800">
            <Truck className="w-5 h-5 text-primary shrink-0" />
            {selectedItems.length === 0 ? (
              <span className="text-slate-600">Select items below to calculate delivery & checkout total.</span>
            ) : isFreeShipping ? (
              <span className="font-semibold text-primary">
                Congratulations! You unlocked FREE Delivery on selected items.
              </span>
            ) : (
              <span>
                Add{" "}
                <strong>
                  {siteConfig.currency}{" "}
                  {(siteConfig.commerce.freeShippingThreshold - selectedSubtotal).toLocaleString()}
                </strong>{" "}
                more to unlock <strong>FREE Delivery</strong>!
              </span>
            )}
          </div>

          {/* Select / Deselect All Control Bar */}
          <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="flex items-center gap-2.5 text-sm font-bold text-slate-800 hover:text-primary transition"
            >
              {allSelected ? (
                <CheckSquare className="w-5 h-5 text-primary" />
              ) : (
                <Square className="w-5 h-5 text-slate-400" />
              )}
              <span>{allSelected ? "Deselect All Items" : "Select All Items"}</span>
            </button>
            <span className="text-xs font-semibold text-slate-500">
              {selectedItems.length} of {items.length} selected for checkout
            </span>
          </div>

          {items.map(({ product, quantity }) => {
            const isChecked = selectedIds.includes(product._id);
            const unitPrice =
              product.discountPrice && product.discountPrice > 0
                ? product.discountPrice
                : product.price;

            return (
              <div
                key={product._id}
                className={`bg-white rounded-xl border p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 transition ${
                  isChecked ? "border-primary/50 ring-1 ring-primary/20" : "border-slate-200 opacity-75"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleItemSelection(product._id)}
                    className="text-primary focus:outline-none shrink-0"
                    title={isChecked ? "Deselect item" : "Select item for checkout"}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-primary" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  <img
                    src={product.images?.[0] || "https://via.placeholder.com/80"}
                    alt={product.title}
                    className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-semibold text-slate-900 hover:text-primary"
                    >
                      {product.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {siteConfig.currency} {unitPrice.toLocaleString()} / {product.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 ml-auto">
                  <div className="flex items-center border border-slate-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateQty(product._id, quantity - 1)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(product._id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-bold text-slate-900 min-w-[90px] text-right">
                    {siteConfig.currency} {(unitPrice * quantity).toLocaleString()}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Checkout Form + Promo Code + Payment Accounts */}
        <form
          onSubmit={handlePlaceOrder}
          className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              Checkout ({selectedItems.length} {selectedItems.length === 1 ? "item" : "items"})
            </h2>
            <Link to="/profile" className="text-xs text-primary font-semibold hover:underline">
              Edit Saved Address
            </Link>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Receiver Name</label>
            <input
              type="text"
              required
              value={shippingAddress.fullName}
              onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                required
                value={shippingAddress.phone}
                onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={shippingAddress.city}
                onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complete Street / Site Address
              </label>
              <input
                type="text"
                required
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Code</label>
              <input
                type="text"
                value={shippingAddress.postalCode}
                onChange={(e) =>
                  setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          {/* Promo / Coupon Code Box */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-primary" /> Have a Promo / Coupon Code?
            </label>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg text-xs">
                <span className="font-bold text-emerald-800">
                  {appliedCoupon.code} Applied (-{siteConfig.currency}{" "}
                  {appliedCoupon.discountAmount.toLocaleString()})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput("");
                  }}
                  className="text-red-600 hover:text-red-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. WELCOME10)"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono uppercase bg-white"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={applyingCoupon || selectedItems.length === 0}
                  className="px-3.5 py-1.5 rounded-lg bg-secondary text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40"
                >
                  {applyingCoupon ? "..." : "Apply"}
                </button>
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Payment Gateway
            </label>
            <div className="grid grid-cols-2 gap-2">
              {siteConfig.commerce.paymentMethods.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2 px-3 rounded-lg border text-xs font-bold transition text-left flex items-center justify-between ${
                    paymentMethod === method
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{method === "COD" ? "Cash on Delivery" : method}</span>
                  {paymentMethod === method && <span className="w-2 h-2 rounded-full bg-primary" />}
                </button>
              ))}
            </div>
          </div>

          {/* Official Store Payment Account Card */}
          {paymentMethod !== "COD" && selectedAccount && (
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official {paymentMethod} Account
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  Pay: {siteConfig.currency} {grandTotal.toLocaleString()}
                </span>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-lg space-y-1 text-xs">
                <p className="text-slate-400">
                  Provider: <strong className="text-white">{selectedAccount.bankOrProvider}</strong>
                </p>
                <p className="text-slate-400">
                  Account Title: <strong className="text-white">{selectedAccount.title}</strong>
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    {selectedAccount.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount(selectedAccount.accountNumber)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold"
                  >
                    {copiedAccount ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedAccount ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">
                <strong>Step 1:</strong> {selectedAccount.instructions}
              </p>

              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Step 2: Your Sender Account / Mobile # *
                  </label>
                  <input
                    type="text"
                    required
                    value={senderAccount}
                    onChange={(e) => setSenderAccount(e.target.value)}
                    placeholder="e.g. 0300-XXXXXXX or Sender Name"
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Step 3: Transaction ID (TID / Reference #) *
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. 09876543211"
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs placeholder:text-slate-500"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Delivery Instructions (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Landmark or gate instructions..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Selected Items Subtotal</span>
              <span>
                {siteConfig.currency} {selectedSubtotal.toLocaleString()}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Promo Discount ({appliedCoupon.code})</span>
                <span>
                  - {siteConfig.currency} {discountAmount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span>
                {shippingFee === 0
                  ? "FREE"
                  : `${siteConfig.currency} ${shippingFee.toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-100">
              <span>Grand Total</span>
              <span>
                {siteConfig.currency} {grandTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing || selectedItems.length === 0}
            className="w-full py-3 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-40 text-white font-semibold text-sm transition shadow-sm"
          >
            {placing
              ? "Submitting Order..."
              : selectedItems.length === 0
              ? "Select Items to Checkout"
              : `Confirm & Place Order (${selectedItems.length} ${selectedItems.length === 1 ? "item" : "items"})`}
          </button>
        </form>
      </div>
    </div>
  );
}

