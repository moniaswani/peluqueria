"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export default function Navbar() {
  const pathname = usePathname();
  const { t, locale, setLocale } = useLanguage();

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/services", label: t.nav.services },
    { href: "/book", label: t.nav.book },
  ];

  return (
    <header className="border-b border-pink-100 bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16]">
          <Scissors size={20} className="text-pink-500" />
          Salon Boulevard
        </Link>

        <nav className="hidden sm:flex items-center gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`font-[family-name:var(--font-inter)] text-sm transition-colors ${
                pathname === l.href
                  ? "text-pink-500 font-semibold"
                  : "text-pink-900/60 hover:text-pink-600"
              }`}
            >
              {l.label}
            </Link>
          ))}

          {/* Language toggle */}
          <button
            onClick={() => setLocale(locale === "en" ? "es" : "en")}
            className="text-xs font-semibold font-[family-name:var(--font-inter)] border border-pink-200 rounded-full px-3 py-1 text-pink-600 hover:bg-pink-50 transition-colors"
          >
            {locale === "en" ? "ES" : "EN"}
          </button>
        </nav>

        <div className="sm:hidden flex items-center gap-3">
          <button
            onClick={() => setLocale(locale === "en" ? "es" : "en")}
            className="text-xs font-semibold font-[family-name:var(--font-inter)] border border-pink-200 rounded-full px-3 py-1 text-pink-600"
          >
            {locale === "en" ? "ES" : "EN"}
          </button>
          <Link
            href="/book"
            className="bg-pink-500 text-white text-sm font-semibold px-4 py-2 rounded-full hover:bg-pink-600 transition-colors"
          >
            {t.nav.book}
          </Link>
        </div>
      </div>
    </header>
  );
}
