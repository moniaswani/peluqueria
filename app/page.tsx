"use client";

import Link from "next/link";
import Image from "next/image";
import { Scissors, Calendar, Star } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

export default function Home() {
  const { t } = useLanguage();

  const features = [
    { icon: <Scissors size={32} className="text-pink-400 mx-auto mb-4" />, title: t.home.feature1Title, body: t.home.feature1Body },
    { icon: <Calendar size={32} className="text-pink-400 mx-auto mb-4" />, title: t.home.feature2Title, body: t.home.feature2Body },
    { icon: <Star size={32} className="text-pink-400 mx-auto mb-4" />, title: t.home.feature3Title, body: t.home.feature3Body },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Background image */}
        <Image
          src="/image.jpg"
          alt="Salon Boulevard"
          fill
          className="object-cover"
          priority
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/45" />

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-28 text-center w-full">
          <p className="text-pink-300 text-sm font-[family-name:var(--font-inter)] uppercase tracking-widest mb-4">
            {t.home.welcomeTo}
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-5xl sm:text-7xl font-bold leading-tight mb-6 text-white">
            Salon Boulevard
          </h1>
          <p className="text-white/80 text-lg max-w-md mx-auto mb-10 font-[family-name:var(--font-inter)]">
            {t.home.tagline}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/book"
              className="bg-pink-500 text-white font-semibold px-8 py-3 rounded-full hover:bg-pink-600 transition-colors font-[family-name:var(--font-inter)] shadow-lg"
            >
              {t.home.bookCta}
            </Link>
            <Link
              href="/services"
              className="border border-white/60 text-white font-semibold px-8 py-3 rounded-full hover:bg-white/10 transition-colors font-[family-name:var(--font-inter)]"
            >
              {t.home.servicesCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid sm:grid-cols-3 gap-8 text-center">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm border border-pink-100 hover:border-pink-200 transition-colors">
              {f.icon}
              <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] mb-2">
                {f.title}
              </h3>
              <p className="text-pink-800/60 text-sm leading-relaxed font-[family-name:var(--font-inter)]">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <section className="bg-pink-50 border-y border-pink-100">
        <div className="max-w-5xl mx-auto px-6 py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-[#1f0a16]">
              {t.home.ctaHeading}
            </h2>
            <p className="text-pink-700/70 mt-1 font-[family-name:var(--font-inter)]">
              {t.home.ctaBody}
            </p>
          </div>
          <Link
            href="/book"
            className="shrink-0 bg-pink-500 text-white font-semibold px-8 py-3 rounded-full hover:bg-pink-600 transition-colors font-[family-name:var(--font-inter)] shadow-sm"
          >
            {t.home.ctaButton}
          </Link>
        </div>
      </section>
    </div>
  );
}
