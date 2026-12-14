import { useState, useEffect } from "react";
import { Plus, Trash2, PackageCheck, Layers, Box, Pencil, Check, X, MessageSquare, Eye, EyeOff, Ticket, Users, UserCheck, UserX } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "admin";

  const [activeTab, setActiveTab] = useState("orders");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [usersList, setUsersList] = useState([]);

  // Inline Edit State
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ price: "", discountPrice: "", stock: "" });
  const [savingEdit, setSavingEdit] = useState(false);

  // New Category & Product State
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [prodForm, setProdForm] = useState({
    title: "",
    sku: "",
    description: "",
    price: "",
    discountPrice: "",
    stock: "",
    unit: "piece",
    category: "",
    imageUrls: "",
  });
  const [specs, setSpecs] = useState(
    (siteConfig.commerce?.specLabels || ["Brand", "Grade"]).slice(0, 2).map((label) => ({ key: label, value: "" }))
  );

  // New Coupon Form State
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "percentage",
    discountValue: "",
    minOrderAmount: "0",
    maxDiscountAmount: "0",
    expiresAt: "",
    usageLimit: "100",
  });

  const loadAllData = async () => {
    const [ordRes, prodRes, catRes, revRes, coupRes, usrRes] = await Promise.all([
      axiosClient.get("/orders").catch(() => ({ data: { orders: [] } })),
      axiosClient.get("/products?limit=100").catch(() => ({ data: { products: [] } })),
      axiosClient.get("/categories").catch(() => ({ data: [] })),
      axiosClient.get("/reviews/admin/all").catch(() => ({ data: [] })),
      isAdmin ? axiosClient.get("/coupons/admin/all").catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
      isAdmin ? axiosClient.get("/auth/admin/users").catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
    ]);

    setOrders(ordRes.data?.orders || []);
    setProducts(prodRes.data?.products || []);
    setCategories(catRes.data || []);
    setReviews(revRes.data || []);
    if (isAdmin) {
      setCoupons(coupRes?.data || []);
      setUsersList(usrRes?.data || []);
    }
  };

  useEffect(() => {
    if (currentUser) loadAllData();
  }, [currentUser?.role]);

  const handleStatusChange = async (orderId, orderStatus, paymentStatus) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { orderStatus, paymentStatus });
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/categories", { name: catName, description: catDesc });
      setCatName("");
      setCatDesc("");
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const specificationsObj = {};
      specs.forEach((s) => {
        if (s.key.trim() && s.value.trim()) specificationsObj[s.key.trim()] = s.value.trim();
      });

      const parsedImages = prodForm.imageUrls
        ? prodForm.imageUrls.split(",").map((u) => u.trim()).filter(Boolean)
        : [];

      await axiosClient.post("/products", {
        ...prodForm,
        price: Number(prodForm.price),
        discountPrice: prodForm.discountPrice ? Number(prodForm.discountPrice) : null,
        stock: Number(prodForm.stock),
        images: parsedImages,
        specifications: specificationsObj,
      });

      setProdForm({
        title: "", sku: "", description: "", price: "", discountPrice: "", stock: "", unit: "piece", category: "", imageUrls: "",
      });
      alert("Product added successfully!");
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/coupons/admin", couponForm);
      setCouponForm({
        code: "",
        discountType: "percentage",
        discountValue: "",
        minOrderAmount: "0",
        maxDiscountAmount: "0",
        expiresAt: "",
        usageLimit: "100",
      });
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleCoupon = async (id) => {
    await axiosClient.patch(`/coupons/admin/${id}/toggle`);
    loadAllData();
  };

  const handleDeleteCoupon = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    await axiosClient.delete(`/coupons/admin/${id}`);
    loadAllData();
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await axiosClient.patch(`/auth/admin/users/${userId}/role`, { role });
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleUserActive = async (userId) => {
    try {
      await axiosClient.patch(`/auth/admin/users/${userId}/toggle-active`);
      loadAllData();
    } catch (err) {
      alert(err.message);
    }
  };

  const startEditing = (product) => {
    setEditingId(product._id);
    setEditValues({ price: product.price, discountPrice: product.discountPrice || "", stock: product.stock });
  };

  const handleSaveEdit = async (productId) => {
    setSavingEdit(true);
    try {
      await axiosClient.patch(`/products/${productId}`, {
        price: Number(editValues.price),
        discountPrice: editValues.discountPrice ? Number(editValues.discountPrice) : null,
        stock: Number(editValues.stock),
      });
      setEditingId(null);
      loadAllData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Remove this product?")) return;
    await axiosClient.delete(`/products/${id}`);
    loadAllData();
  };

  const handleToggleReview = async (id) => {
    await axiosClient.patch(`/reviews/admin/${id}/toggle`);
    loadAllData();
  };

  const handleDeleteReview = async (id) => {
    if (!confirm("Delete this review permanently?")) return;
    await axiosClient.delete(`/reviews/admin/${id}`);
    loadAllData();
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesStatus = orderStatusFilter === "all" || ord.orderStatus === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ord.orderNumber?.toLowerCase().includes(q) ||
      ord.shippingAddress?.fullName?.toLowerCase().includes(q) ||
      ord.shippingAddress?.phone?.toLowerCase().includes(q) ||
      ord.transactionId?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">
              {siteConfig.brandName} {isAdmin ? "Admin Control Panel" : "Staff Operations Panel"}
            </h1>
            <span className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${isAdmin ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
              {currentUser?.role}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? "Full store ownership: revenue, orders, inventory, promo codes, users & reviews"
              : "Operations access: manage customer orders, product stock/pricing, categories & reviews"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === "orders" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <PackageCheck className="w-4 h-4" /> Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === "products" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Box className="w-4 h-4" /> Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === "categories" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-4 h-4" /> Categories ({categories.length})
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab("coupons")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === "coupons" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Ticket className="w-4 h-4" /> Coupons ({coupons.length})
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === "users" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Users className="w-4 h-4" /> Users ({usersList.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
              activeTab === "reviews" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <MessageSquare className="w-4 h-4" /> Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {/* 4 KPI SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            {isAdmin ? "Net Revenue" : "Total Orders"}
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {isAdmin
              ? `${siteConfig.currency} ${orders
                  .filter((o) => o.orderStatus !== "cancelled")
                  .reduce((sum, o) => sum + (o.grandTotal || 0), 0)
                  .toLocaleString()}`
              : orders.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Pending Orders</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {orders.filter((o) => o.orderStatus === "pending").length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            {isAdmin ? "Registered Users" : "Active Products"}
          </p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {isAdmin ? usersList.length : products.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Low / Out of Stock</p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">{products.filter((p) => p.stock < 15).length}</p>
        </div>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Search by Order #, Customer Name, Phone, or TID..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              className="w-full sm:w-96 px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-primary"
            />
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500">Status:</span>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white font-medium"
              >
                <option value="all">All Orders ({orders.length})</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment & TID</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      No orders match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord._id}>
                      <td className="px-4 py-3 font-mono font-bold">{ord.orderNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{ord.shippingAddress?.fullName}</div>
                        <div className="text-xs text-slate-500">{ord.shippingAddress?.phone} — {ord.shippingAddress?.city}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">{ord.items.map((i, idx) => <div key={idx}>{i.title} × {i.quantity}</div>)}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold">{siteConfig.currency} {ord.grandTotal.toLocaleString()}</div>
                        {ord.couponCode && <div className="text-[11px] text-emerald-700 font-semibold">Code: {ord.couponCode} (-{ord.discountAmount})</div>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-bold mb-0.5">{ord.paymentMethod}</div>
                        {ord.transactionId && <div className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mb-1">TID: {ord.transactionId}</div>}
                        {ord.notes && <div className="text-[11px] text-slate-500 mb-1">{ord.notes}</div>}
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) => handleStatusChange(ord._id, ord.orderStatus, e.target.value)}
                          className="text-xs border rounded px-2 py-1 bg-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={ord.orderStatus}
                          disabled={ord.orderStatus === "cancelled"}
                          onChange={(e) => handleStatusChange(ord._id, e.target.value, ord.paymentStatus)}
                          className="text-xs border rounded px-2 py-1 bg-white font-medium"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleCreateProduct} className="bg-white rounded-xl border p-5 space-y-3 h-fit">
            <h2 className="font-bold border-b pb-2">Add New Product</h2>
            <input type="text" required placeholder="Product Title" value={prodForm.title} onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <select required value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required placeholder="Price" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input type="number" placeholder="Discount Price" value={prodForm.discountPrice} onChange={(e) => setProdForm({ ...prodForm, discountPrice: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required placeholder="Stock Qty" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input type="text" required placeholder="Unit (bag, kg, piece)" value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <input type="text" placeholder="Image URLs (comma-separated for gallery)" value={prodForm.imageUrls} onChange={(e) => setProdForm({ ...prodForm, imageUrls: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <p className="text-[11px] text-slate-400 mt-0.5">Tip: Paste multiple URLs separated by commas for gallery thumbnails.</p>
            </div>
            <textarea required rows={2} placeholder="Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />

            <div className="pt-2 border-t">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold">Specifications</span>
                <button type="button" onClick={() => setSpecs([...specs, { key: "", value: "" }])} className="text-xs text-primary font-semibold flex items-center gap-0.5"><Plus className="w-3 h-3" /> Add Field</button>
              </div>
              {specs.map((sp, idx) => (
                <div key={idx} className="flex gap-1.5 mb-2">
                  <input type="text" placeholder="Key" value={sp.key} onChange={(e) => { const u = [...specs]; u[idx].key = e.target.value; setSpecs(u); }} className="w-1/2 px-2.5 py-1.5 border rounded text-xs" />
                  <input type="text" placeholder="Value" value={sp.value} onChange={(e) => { const u = [...specs]; u[idx].value = e.target.value; setSpecs(u); }} className="w-1/2 px-2.5 py-1.5 border rounded text-xs" />
                </div>
              ))}
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-white text-sm font-semibold">Save Product</button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const isEditing = editingId === p._id;
                  return (
                    <tr key={p._id}>
                      <td className="px-4 py-3 font-medium">{p.title}</td>
                      <td className="px-4 py-3">{isEditing ? <input type="number" value={editValues.price} onChange={(e) => setEditValues({ ...editValues, price: e.target.value })} className="w-20 px-2 py-1 border rounded text-xs" /> : p.price.toLocaleString()}</td>
                      <td className="px-4 py-3">{isEditing ? <input type="number" value={editValues.discountPrice} onChange={(e) => setEditValues({ ...editValues, discountPrice: e.target.value })} className="w-20 px-2 py-1 border rounded text-xs" /> : (p.discountPrice || "—")}</td>
                      <td className="px-4 py-3">{isEditing ? <input type="number" value={editValues.stock} onChange={(e) => setEditValues({ ...editValues, stock: e.target.value })} className="w-16 px-2 py-1 border rounded text-xs" /> : p.stock}</td>
                      <td className="px-4 py-3 text-right">
                        {isEditing ? (
                          <div className="inline-flex gap-1">
                            <button type="button" onClick={() => handleSaveEdit(p._id)} disabled={savingEdit} className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => setEditingId(null)} className="p-1.5 rounded bg-slate-200"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        ) : (
                          <div className="inline-flex gap-1">
                            <button type="button" onClick={() => startEditing(p)} className="p-1.5 text-slate-600 hover:text-primary" title="Edit Price/Stock"><Pencil className="w-4 h-4" /></button>
                            {isAdmin && (
                              <button type="button" onClick={() => handleDeleteProduct(p._id)} className="p-1.5 text-red-500" title="Delete Product (Admin Only)"><Trash2 className="w-4 h-4" /></button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <form onSubmit={handleCreateCategory} className="bg-white rounded-xl border p-5 space-y-3 h-fit">
            <h2 className="font-bold border-b pb-2">Create Category</h2>
            <input type="text" required placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input type="text" placeholder="Short Description" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-white text-sm font-semibold">Add Category</button>
          </form>
          <div className="md:col-span-2 bg-white rounded-xl border divide-y">
            {categories.map((c) => (
              <div key={c._id} className="p-4 flex justify-between items-center">
                <div><h3 className="font-semibold">{c.name}</h3><p className="text-xs text-slate-500">{c.description}</p></div>
                <span className="text-xs font-mono text-slate-400">/{c.slug}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PROMO & COUPON CODES (ADMIN ONLY) */}
      {isAdmin && activeTab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleCreateCoupon} className="bg-white rounded-xl border p-5 space-y-3 h-fit">
            <h2 className="font-bold border-b pb-2">Create Promo Coupon</h2>
            <input type="text" required placeholder="Code (e.g. WELCOME10)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 border rounded-lg text-sm font-mono uppercase" />
            <div className="grid grid-cols-2 gap-2">
              <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount ({siteConfig.currency})</option>
              </select>
              <input type="number" required placeholder="Value (e.g. 10 or 500)" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Min Order ({siteConfig.currency})</label>
                <input type="number" value={couponForm.minOrderAmount} onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Max Discount (0 = No cap)</label>
                <input type="number" value={couponForm.maxDiscountAmount} onChange={(e) => setCouponForm({ ...couponForm, maxDiscountAmount: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Expiry Date</label>
                <input type="date" required value={couponForm.expiresAt} onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Usage Limit</label>
                <input type="number" value={couponForm.usageLimit} onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-white text-sm font-semibold">Create Coupon</button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min Order</th>
                  <th className="px-4 py-3">Used</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3 font-mono font-bold text-primary">{c.code}</td>
                    <td className="px-4 py-3 font-semibold">
                      {c.discountType === "percentage" ? `${c.discountValue}% OFF` : `${siteConfig.currency} ${c.discountValue} OFF`}
                    </td>
                    <td className="px-4 py-3">{siteConfig.currency} {c.minOrderAmount.toLocaleString()}</td>
                    <td className="px-4 py-3">{c.usedCount} / {c.usageLimit}</td>
                    <td className="px-4 py-3 text-xs">{new Date(c.expiresAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                        {c.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button type="button" onClick={() => handleToggleCoupon(c._id)} className="p-1.5 rounded bg-slate-100 hover:bg-slate-200" title="Pause/Activate">
                        {c.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button type="button" onClick={() => handleDeleteCoupon(c._id)} className="p-1.5 rounded text-red-600 hover:bg-red-50" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: REGISTERED USERS MANAGEMENT (ADMIN ONLY) */}
      {isAdmin && activeTab === "users" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Email Verified</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => {
                const isSelf = u._id === currentUser?._id;
                return (
                  <tr key={u._id}>
                    <td className="px-4 py-3 flex items-center gap-3">
                      <img
                        src={u.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"}
                        alt={u.fullName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-semibold text-slate-900">
                          {u.fullName} {isSelf && <span className="text-[11px] text-primary">(You)</span>}
                        </div>
                        <div className="text-[11px] text-slate-400">Joined {new Date(u.createdAt).toLocaleDateString()}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div>{u.email}</div>
                      <div className="text-slate-400">{u.phone || "No phone"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${u.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {u.isVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="text-xs border rounded px-2 py-1 bg-white font-semibold capitalize disabled:opacity-60"
                      >
                        <option value="customer">Customer</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {u.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleToggleUserActive(u._id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold ${
                            u.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {u.isActive ? <><UserX className="w-3.5 h-3.5" /> Suspend</> : <><UserCheck className="w-3.5 h-3.5" /> Activate</>}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: REVIEWS MODERATION */}
      {activeTab === "reviews" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-medium">{r.product?.title || "Product"}</td>
                  <td className="px-4 py-3 text-xs">{r.user?.fullName} ({r.user?.email})</td>
                  <td className="px-4 py-3 font-bold text-amber-500">{r.rating} ★</td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs">{r.comment}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.isApproved ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                      {r.isApproved ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button type="button" onClick={() => handleToggleReview(r._id)} title="Show/Hide Review" className="p-1.5 rounded bg-slate-100 hover:bg-slate-200">
                      {r.isApproved ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button type="button" onClick={() => handleDeleteReview(r._id)} title="Delete Review" className="p-1.5 rounded text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}