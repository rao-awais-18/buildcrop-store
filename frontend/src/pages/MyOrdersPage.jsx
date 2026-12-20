import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  ShoppingCart,
  Truck,
  CheckCircle2,
  Clock,
  Receipt,
  ShieldCheck,
  ArrowRight,
  Calendar,
  MapPin,
  Printer,
} from "lucide-react";
import api from "../api/axiosClient.js";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  processing: {
    label: "Processing",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Package,
  },
  shipped: {
    label: "In Transit",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-rose-50 text-rose-700 border-rose-200",
    icon: Clock,
  },
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/my-orders");
        if (!active) return;
        const list = res.data?.orders || res.data?.data || res.data || [];
        setOrders(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load orders.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const totalOrders = orders.length;
  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes((o.status || "").toLowerCase())
  ).length;
  const completedOrders = orders.filter(
    (o) => (o.status || "").toLowerCase() === "delivered"
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header + Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              My Orders &amp; Receipts
            </h1>
            <p className="text-sm text-slate-500">
              Track shipments, view order details, and print official receipts
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition shadow-sm self-start sm:self-auto"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Total Orders
            </p>
            <p className="text-xl font-extrabold text-slate-900">{totalOrders}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Active / In Transit
            </p>
            <p className="text-xl font-extrabold text-slate-900">{activeOrders}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Delivered
            </p>
            <p className="text-xl font-extrabold text-slate-900">{completedOrders}</p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600">Loading your orders...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Premium Empty State */}
      {!loading && !error && orders.length === 0 && (
        <div className="bg-gradient-to-br from-white via-slate-50/80 to-emerald-50/40 border border-slate-200/90 rounded-3xl p-8 sm:p-12 text-center shadow-sm">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100/80 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-5 shadow-inner">
            <ShoppingBag className="w-9 h-9" />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
            No orders placed yet
          </h2>
          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto mb-7">
            Once you checkout cement, steel rebar, or crop protection items, your
            live dispatch status and printable receipts will appear here.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition shadow-lg shadow-emerald-600/20"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/cart"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-semibold transition"
            >
              <ShoppingCart className="w-4 h-4 text-emerald-600" />
              <span>View Cart</span>
            </Link>
          </div>

          {/* Trust Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 text-left">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">24h Site Dispatch</p>
                <p className="text-xs text-slate-500">Fast cargo across Sahiwal &amp; Bahawalnagar</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Receipt className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">Instant Digital Receipts</p>
                <p className="text-xs text-slate-500">Print or save official invoices anytime</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-800">100% Genuine &amp; Sealed</p>
                <p className="text-xs text-slate-500">Factory-direct verified building &amp; agri stock</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const key = (order.status || "pending").toLowerCase();
            const cfg = STATUS_CONFIG[key] || STATUS_CONFIG.pending;
            const StatusIcon = cfg.icon;
            const items = order.items || order.orderItems || [];
            const total = order.totalAmount ?? order.total ?? 0;

            return (
              <div
                key={order._id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-extrabold text-slate-900">
                        Order #{(order._id || "").slice(-8).toUpperCase()}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${cfg.color}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        {cfg.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {order.createdAt && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(order.createdAt).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      )}
                      {(order.shippingAddress?.city || order.address) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {order.shippingAddress?.city || order.address}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[11px] font-medium text-slate-500 uppercase">
                        Total Amount
                      </p>
                      <p className="text-lg font-extrabold text-emerald-700">
                        Rs. {Number(total).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Receipt</span>
                    </button>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 bg-slate-50/80 rounded-xl px-3.5 py-2.5 text-sm"
                      >
                        <div className="truncate">
                          <p className="font-semibold text-slate-800 truncate">
                            {item.title || item.name || item.product?.title || "Product"}
                          </p>
                          <p className="text-xs text-slate-500">
                            Qty: {item.quantity || 1}
                          </p>
                        </div>
                        <span className="font-bold text-slate-900 whitespace-nowrap">
                          Rs. {Number(item.price || 0).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}