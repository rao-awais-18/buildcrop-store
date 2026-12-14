import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck } from "lucide-react";
import { siteConfig } from "../config/siteConfig.js";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-display font-extrabold flex items-center justify-center">
              {siteConfig.brandName.charAt(0)}
            </div>
            <span className="font-display font-extrabold text-lg text-white">
              {siteConfig.brandName}
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
            {siteConfig.hero.subtitle}
          </p>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Certified Wholesale & Retail Supplier</span>
          </div>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider mb-3">
            Quick Navigation
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link to="/" className="hover:text-emerald-400 transition">Full Product Catalog</Link></li>
            <li><Link to="/cart" className="hover:text-emerald-400 transition">Shopping Cart & Checkout</Link></li>
            <li><Link to="/wishlist" className="hover:text-emerald-400 transition">Saved Wishlist</Link></li>
            <li><Link to="/orders" className="hover:text-emerald-400 transition">Track My Orders</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider mb-3">
            Head Office & Dispatch
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{siteConfig.contact.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{siteConfig.contact.email}</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{siteConfig.contact.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.
      </div>
    </footer>
  );
}