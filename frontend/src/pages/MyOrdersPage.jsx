import { useState, useEffect } from "react";
import { Package, FileText, XCircle } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { siteConfig } from "../config/siteConfig.js";
import ReceiptModal from "../components/ReceiptModal.jsx";

const STATUS_COLORS = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchMyOrders = () => {
    setLoading(true);
    axiosClient
      .get("/orders/my-orders")
      .then((res) => setOrders(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { orderStatus: "cancelled" });
      fetchMyOrders();
    } catch (err) {
      alert(err.message || "Could not cancel order");
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        {[1, 2].map((n) => (
          <div key={n} className="h-36 rounded-xl bg-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Package className="w-6 h-6 text-primary" /> My Orders & Receipts
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
                  <span className="text-xs text-slate-400 ml-3">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                    {order.paymentMethod} ({order.paymentStatus})
                  </span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold uppercase ${
                      STATUS_COLORS[order.orderStatus] || "bg-slate-100"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <button
                    onClick={() => setSelectedReceipt(order)}
                    className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white font-semibold transition"
                  >
                    <FileText className="w-3.5 h-3.5" /> Receipt
                  </button>
                  {order.orderStatus === "pending" && (
                    <button
                      onClick={() => handleCancelOrder(order._id)}
                      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-semibold transition"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="divide-y divide-slate-100 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="py-2 flex justify-between">
                    <span className="text-slate-700">
                      {item.title} × <strong>{item.quantity}</strong> ({item.unit})
                    </span>
                    <span className="font-medium text-slate-900">
                      {siteConfig.currency} {(item.subtotal || 0).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm">
                <span className="text-slate-500">
                  Deliver to: {order.shippingAddress?.street}, {order.shippingAddress?.city}
                </span>
                <span className="text-base font-bold text-slate-900">
                  Total: {siteConfig.currency} {(order.grandTotal || 0).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal order={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
    </div>
  );
}
