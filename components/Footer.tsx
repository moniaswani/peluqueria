"use client";

import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const phone = process.env.NEXT_PUBLIC_SALON_PHONE || "+34 600 000 000";
  const address = process.env.NEXT_PUBLIC_SALON_ADDRESS || "Calle Example 1, Madrid";
  const email = process.env.NEXT_PUBLIC_SALON_EMAIL || "info@salonboulevard.com";

  return (
    <footer className="bg-pink-950 text-pink-100 mt-16">
      <div className="max-w-5xl mx-auto px-6 py-12 grid sm:grid-cols-3 gap-8">
        <div>
          <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white mb-3">
            Salon Boulevard
          </h3>
          <p className="text-sm text-pink-300">{t.footer.tagline}</p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-widest text-pink-400">
            {t.footer.contact}
          </h4>
          <p className="flex items-center gap-2 text-sm"><Phone size={14} /> {phone}</p>
          <p className="flex items-center gap-2 text-sm"><Mail size={14} /> {email}</p>
          <p className="flex items-start gap-2 text-sm">
            <MapPin size={14} className="mt-0.5 shrink-0" /> {address}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-widest text-pink-400">
            {t.footer.hours}
          </h4>
          <div className="text-sm space-y-1">
            <p className="flex items-center gap-2"><Clock size={14} /> {t.footer.weekdays}</p>
            <p className="pl-5">{t.footer.saturday}</p>
            <p className="pl-5 text-pink-500">{t.footer.sunday}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-pink-900 text-center text-xs text-pink-600 py-4">
        © {new Date().getFullYear()} Salon Boulevard. {t.footer.rights}
      </div>
    </footer>
  );
}
