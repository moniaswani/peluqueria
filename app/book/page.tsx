"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { Service } from "@/types";
import BookingWizard from "@/components/BookingWizard";
import { useLanguage } from "@/components/LanguageContext";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function BookPageInner() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const preselectedServiceId = searchParams.get("service") || undefined;
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("category")
      .order("price_cents")
      .then(({ data }) => setServices((data as Service[]) || []));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-6 py-14">
      <div className="text-center mb-10">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[#1f0a16] mb-3">
          {t.booking.heading}
        </h1>
        <p className="text-pink-700/70 font-[family-name:var(--font-inter)]">
          {t.booking.subheading}
        </p>
      </div>
      <BookingWizard services={services} preselectedServiceId={preselectedServiceId} />
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense>
      <BookPageInner />
    </Suspense>
  );
}
