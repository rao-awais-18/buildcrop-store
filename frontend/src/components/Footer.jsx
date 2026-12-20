import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from "lucide-react";

export default function Footer() {
  const mapsDirectionsUrl =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("Loharan Wali Khui, Pakpattan Road, Sahiwal, Pakistan");

  return (
    <footer className="bg-[#070d19] text-slate-300 border-t border-white/10 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition">
                H
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Hafiz-BuildCrop
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xs">
              Order certified OPC Cement, Grade-60 Steel Rebar, and genuine Crop Protection Pesticides &amp; Fertilizers at competitive rates.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Certified Supplier</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-emerald-400 transition">Full Product Catalog</Link></li>
              <li><Link to="/cart" className="hover:text-emerald-400 transition">Shopping Cart &amp; Checkout</Link></li>
              <li><Link to="/wishlist" className="hover:text-emerald-400 transition">Saved Wishlist</Link></li>
              <li><Link to="/orders" className="hover:text-emerald-400 transition">Track My Orders</Link></li>
            </ul>
          </div>

          {/* Clickable Contacts */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Head Office &amp; Dispatch
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="tel:+923062808453"
                  className="inline-flex items-center gap-2.5 hover:text-emerald-400 transition group"
                >
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>+92 306 2808453</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@buildcrop.pk?subject=BuildCrop%20Inquiry"
                  className="inline-flex items-center gap-2.5 hover:text-emerald-400 transition group"
                >
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>support@buildcrop.pk</span>
                </a>
              </li>
              <li>
                <a
                  href={mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2.5 hover:text-emerald-400 transition group"
                >
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="inline-flex items-center gap-1">
                    Loharan Wali Khui, Pakpattan Road Sahiwal
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© 2026 Hafiz-BuildCrop. All rights reserved.</span>
          <span>Sahiwal &amp; Bahawalnagar Dispatch</span>
        </div>
      </div>
    </footer>
  );
}