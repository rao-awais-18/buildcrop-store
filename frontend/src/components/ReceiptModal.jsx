import { useState } from "react";
import { Download, Printer, X, CheckCircle2, Clock } from "lucide-react";
import { siteConfig } from "../config/siteConfig.js";

export default function ReceiptModal({ order, onClose }) {
  const [downloading, setDownloading] = useState(false);
  if (!order) return null;

  const subtotal =
    typeof order.itemsSubtotal === "number"
      ? order.itemsSubtotal
      : order.items?.reduce((sum, i) => sum + (i.subtotal || 0), 0) || order.grandTotal || 0;
  const shipping = typeof order.shippingFee === "number" ? order.shippingFee : 0;
  const grandTotal = typeof order.grandTotal === "number" ? order.grandTotal : subtotal + shipping;
  const payStatus = (order.paymentStatus || "pending").toLowerCase();
  const invCode = order.orderNumber || order._id?.slice(-6).toUpperCase();

  const handleDownloadPDF = async () => {
    const element = document.getElementById("printable-receipt");
    if (!element) return;

    if (window.html2pdf) {
      setDownloading(true);
      try {
        await window
          .html2pdf()
          .set({
            margin: 10,
            filename: `${siteConfig.brandName}-Receipt-${invCode}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(element)
          .save();
      } finally {
        setDownloading(false);
      }
    } else {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Top Action Bar */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <span className="text-sm font-semibold">Official Store Receipt</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow"
            >
              <Download className="w-4 h-4" />
              {downloading ? "Generating PDF..." : "Download PDF"}
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Branded Invoice Body */}
        <div id="printable-receipt" className="p-8 space-y-6 bg-white">
          <div className="flex flex-wrap justify-between items-start gap-4 border-b-2 border-slate-200 pb-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-extrabold text-2xl shadow-sm">
                {siteConfig.brandName.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {siteConfig.brandName}
                </h2>
                <p className="text-xs text-slate-500">{siteConfig.tagline}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {siteConfig.contact.address} • {siteConfig.contact.phone}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-md bg-slate-100 text-slate-800 font-mono text-xs font-bold">
                INVOICE #{invCode}
              </span>
              <p className="text-xs text-slate-500 mt-1.5">
                Date: {new Date(order.createdAt).toLocaleString()}
              </p>
              <div className="mt-2">
                {payStatus === "paid" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> PAID ({order.paymentMethod || "COD"})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5" /> {payStatus.toUpperCase()} ({order.paymentMethod || "COD"})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">Billed & Shipped To</p>
              <p className="font-bold text-slate-900">{order.shippingAddress?.fullName || "Customer"}</p>
              <p className="text-slate-600">{order.shippingAddress?.phone}</p>
              <p className="text-slate-600">
                {order.shippingAddress?.street}, {order.shippingAddress?.city}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">Order Status</p>
              <p className="font-bold uppercase text-slate-800">{order.orderStatus}</p>
              {order.transactionId && (
                <p className="text-slate-600 font-mono text-xs mt-1">TID: {order.transactionId}</p>
              )}
            </div>
          </div>

          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2.5">Item</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(order.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-medium text-slate-900">{item.title}</td>
                  <td className="py-3 text-center text-slate-600">
                    {item.quantity} {item.unit || ""}
                  </td>
                  <td className="py-3 text-right text-slate-600">
                    {siteConfig.currency} {(item.priceAtPurchase || 0).toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {siteConfig.currency} {(item.subtotal || 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-slate-200 pt-4 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal:</span>
                <span>{siteConfig.currency} {subtotal.toLocaleString()}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo ({order.couponCode}):</span>
                  <span>- {siteConfig.currency} {order.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee:</span>
                <span>{shipping === 0 ? "FREE" : `${siteConfig.currency} ${shipping.toLocaleString()}`}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Grand Total:</span>
                <span>{siteConfig.currency} {grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-dashed border-slate-200 text-center text-xs text-slate-400">
            Thank you for shopping with <strong className="text-slate-600">{siteConfig.brandName}</strong>!
            <br />
            Support: {siteConfig.contact.email} • {siteConfig.contact.phone}
          </div>
        </div>
      </div>
    </div>
  );
}

