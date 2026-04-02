"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { Service, ServiceCategory } from "@/types";
import Link from "next/link";
import { Clock, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

const categoryOrder: ServiceCategory[] = ["haircut", "color", "treatment", "styling", "other"];

function formatPrice(cents: number) {
  return `€${(cents / 100).toFixed(0)}`;
}

export default function ServicesPage() {
  const { t } = useLanguage();
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("price_cents", { ascending: true })
      .then(({ data }) => setServices((data as Service[]) || []));
  }, []);

  const grouped = categoryOrder.reduce<Record<ServiceCategory, Service[]>>(
    (acc, cat) => {
      acc[cat] = services.filter((s) => s.category === cat);
      return acc;
    },
    {} as Record<ServiceCategory, Service[]>
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-14">
      <div className="text-center mb-12">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[#1f0a16] mb-3">
          {t.services.heading}
        </h1>
        <p className="text-pink-700/70 font-[family-name:var(--font-inter)]">
          {t.services.subheading}
        </p>
      </div>

      {services.length === 0 && (
        <div className="text-center py-16 text-pink-400">
          <p className="font-[family-name:var(--font-inter)]">{t.services.comingSoon}</p>
        </div>
      )}

      <div className="space-y-12">
        {categoryOrder.map((cat) => {
          const catServices = grouped[cat];
          if (!catServices || catServices.length === 0) return null;

          return (
            <section key={cat}>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#1f0a16] mb-5 pb-3 border-b border-pink-100">
                {t.services.categories[cat]}
              </h2>
              <div className="space-y-3">
                {catServices.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between bg-white rounded-xl px-5 py-4 border border-pink-100 hover:border-pink-300 transition-colors group shadow-sm"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-[#1f0a16] font-[family-name:var(--font-inter)]">
                        {service.name}
                      </p>
                      {service.description && (
                        <p className="text-sm text-pink-700/60 mt-0.5 font-[family-name:var(--font-inter)]">
                          {service.description}
                        </p>
                      )}
                      <p className="flex items-center gap-1 text-xs text-pink-400 mt-1 font-[family-name:var(--font-inter)]">
                        <Clock size={12} /> {service.duration_minutes} min
                      </p>
                    </div>
                    <div className="flex items-center gap-4 ml-6">
                      <span className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16]">
                        {formatPrice(service.price_cents)}
                      </span>
                      <Link
                        href={`/book?service=${service.id}`}
                        className="flex items-center gap-1 text-sm bg-pink-500 text-white px-4 py-2 rounded-full hover:bg-pink-600 transition-colors font-[family-name:var(--font-inter)] shrink-0"
                      >
                        {t.services.bookButton} <ChevronRight size={14} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-14 bg-pink-50 rounded-2xl p-8 text-center border border-pink-100">
        <p className="text-pink-700/70 text-sm font-[family-name:var(--font-inter)]">
          {t.services.callUs}{" "}
          <a
            href={`tel:${process.env.NEXT_PUBLIC_SALON_PHONE}`}
            className="text-pink-600 font-semibold underline underline-offset-2"
          >
            {t.services.callLink}
          </a>{" "}
          {t.services.callSuffix}
        </p>
      </div>
    </div>
  );
}
