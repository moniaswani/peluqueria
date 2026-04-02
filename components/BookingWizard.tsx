"use client";

import { useState, useEffect } from "react";
import { Service, TimeSlot } from "@/types";
import { format, addDays, startOfDay } from "date-fns";
import { Calendar, Clock, User, CheckCircle, ChevronLeft } from "lucide-react";
import { useLanguage } from "./LanguageContext";

type Step = "service" | "datetime" | "details" | "confirmed";

interface Props {
  services: Service[];
  preselectedServiceId?: string;
}

function formatPrice(cents: number) {
  return `€${(cents / 100).toFixed(0)}`;
}

function getBookableDates(): Date[] {
  const dates: Date[] = [];
  let cursor = startOfDay(new Date());
  while (dates.length < 30) {
    cursor = addDays(cursor, 1);
    if (cursor.getDay() !== 0) dates.push(new Date(cursor));
  }
  return dates;
}

export default function BookingWizard({ services, preselectedServiceId }: Props) {
  const { t } = useLanguage();
  const [step, setStep] = useState<Step>(preselectedServiceId ? "datetime" : "service");
  const [selectedService, setSelectedService] = useState<Service | null>(
    services.find((s) => s.id === preselectedServiceId) || null
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    booking_id: string;
    service_name: string;
    start_time: string;
    customer_name: string;
  } | null>(null);
  const [bookableDates, setBookableDates] = useState<Date[]>([]);

  useEffect(() => {
    setBookableDates(getBookableDates());
  }, []);

  async function fetchSlots(date: string) {
    if (!selectedService) return;
    setLoadingSlots(true);
    setSlots([]);
    setSelectedSlot(null);
    try {
      const res = await fetch(`/api/availability?date=${date}&service_id=${selectedService.id}`);
      const data = await res.json();
      setSlots(data.slots || []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function handleDateSelect(dateIso: string) {
    setSelectedDate(dateIso);
    fetchSlots(dateIso);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedSlot) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: selectedService.id,
          customer_name: form.name,
          customer_phone: form.phone,
          customer_email: form.email || undefined,
          start_time: selectedSlot.start,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setConfirmation(data);
      setStep("confirmed");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const steps = ["service", "datetime", "details"] as const;
  const stepLabels = [t.booking.step1, t.booking.step2, t.booking.step3];

  if (step === "confirmed" && confirmation) {
    const apptDate = new Date(confirmation.start_time);
    return (
      <div className="bg-white rounded-2xl border border-pink-100 p-10 text-center shadow-sm">
        <CheckCircle size={48} className="text-pink-400 mx-auto mb-4" />
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#1f0a16] mb-2">
          {t.booking.confirmedTitle}
        </h2>
        <p className="text-pink-600 font-[family-name:var(--font-inter)] mb-6">
          {t.booking.confirmedSubtitle}, {confirmation.customer_name.split(" ")[0]}!
        </p>
        <div className="bg-pink-50 rounded-xl p-5 text-left space-y-2 mb-8 border border-pink-100">
          <p className="font-[family-name:var(--font-inter)] text-sm text-[#1f0a16]">
            <span className="font-semibold">{t.booking.serviceLabel}:</span> {confirmation.service_name}
          </p>
          <p className="font-[family-name:var(--font-inter)] text-sm text-[#1f0a16]">
            <span className="font-semibold">{t.booking.dateLabel}:</span>{" "}
            {format(apptDate, "EEEE, MMMM d, yyyy")}
          </p>
          <p className="font-[family-name:var(--font-inter)] text-sm text-[#1f0a16]">
            <span className="font-semibold">{t.booking.timeLabel}:</span> {format(apptDate, "h:mm a")}
          </p>
        </div>
        <p className="text-xs text-pink-400 font-[family-name:var(--font-inter)]">
          {t.booking.bookingId}: {confirmation.booking_id}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-pink-100 overflow-hidden shadow-sm">
      {/* Progress bar */}
      <div className="flex border-b border-pink-100">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`flex-1 py-3 text-center text-xs font-semibold font-[family-name:var(--font-inter)] transition-colors ${
              step === s
                ? "bg-pink-500 text-white"
                : steps.indexOf(step as typeof steps[number]) > i
                ? "bg-pink-50 text-pink-400"
                : "text-pink-300"
            }`}
          >
            {i + 1}. {stepLabels[i]}
          </div>
        ))}
      </div>

      <div className="p-7">
        {/* Step 1: Service */}
        {step === "service" && (
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] mb-5">
              {t.booking.chooseService}
            </h2>
            <div className="space-y-2">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setSelectedService(s); setStep("datetime"); }}
                  className="w-full flex items-center justify-between border border-pink-100 rounded-xl px-5 py-4 hover:border-pink-300 hover:bg-pink-50 transition-all text-left"
                >
                  <div>
                    <p className="font-semibold text-[#1f0a16] font-[family-name:var(--font-inter)]">{s.name}</p>
                    {s.description && (
                      <p className="text-xs text-pink-700/60 font-[family-name:var(--font-inter)] mt-0.5">{s.description}</p>
                    )}
                    <p className="flex items-center gap-1 text-xs text-pink-400 mt-1 font-[family-name:var(--font-inter)]">
                      <Clock size={11} /> {s.duration_minutes} min
                    </p>
                  </div>
                  <span className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] ml-4">
                    {formatPrice(s.price_cents)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === "datetime" && selectedService && (
          <div>
            <button
              onClick={() => setStep("service")}
              className="flex items-center gap-1 text-sm text-pink-400 hover:text-pink-600 mb-5 font-[family-name:var(--font-inter)] transition-colors"
            >
              <ChevronLeft size={16} /> {t.booking.back}
            </button>

            <div className="flex items-center gap-2 mb-6 p-4 bg-pink-50 rounded-xl border border-pink-100">
              <div>
                <p className="text-xs text-pink-400 font-[family-name:var(--font-inter)]">{t.booking.serviceLabel}</p>
                <p className="font-semibold text-[#1f0a16] font-[family-name:var(--font-inter)]">{selectedService.name}</p>
              </div>
              <span className="ml-auto font-[family-name:var(--font-playfair)] font-bold text-[#1f0a16]">
                {formatPrice(selectedService.price_cents)}
              </span>
            </div>

            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] mb-4 flex items-center gap-2">
              <Calendar size={20} className="text-pink-400" /> {t.booking.pickDate}
            </h2>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-8">
              {bookableDates.map((d) => {
                const iso = format(d, "yyyy-MM-dd");
                const isSelected = selectedDate === iso;
                return (
                  <button
                    key={iso}
                    onClick={() => handleDateSelect(iso)}
                    className={`flex flex-col items-center py-2 px-1 rounded-xl border text-xs font-[family-name:var(--font-inter)] transition-all ${
                      isSelected
                        ? "bg-pink-500 border-pink-500 text-white font-semibold"
                        : "border-pink-100 text-pink-700/60 hover:border-pink-300 hover:bg-pink-50"
                    }`}
                  >
                    <span className="text-[10px] uppercase">{format(d, "EEE")}</span>
                    <span className="text-base font-bold">{format(d, "d")}</span>
                    <span className="text-[10px]">{format(d, "MMM")}</span>
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <>
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] mb-4 flex items-center gap-2">
                  <Clock size={20} className="text-pink-400" /> {t.booking.availableTimes}
                </h2>

                {loadingSlots && (
                  <p className="text-sm text-pink-400 font-[family-name:var(--font-inter)]">{t.booking.loadingSlots}</p>
                )}
                {!loadingSlots && slots.length === 0 && (
                  <p className="text-sm text-pink-400 font-[family-name:var(--font-inter)]">{t.booking.noSlots}</p>
                )}
                {!loadingSlots && slots.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.start}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 rounded-xl border text-sm font-[family-name:var(--font-inter)] transition-all ${
                          selectedSlot?.start === slot.start
                            ? "bg-pink-500 border-pink-500 text-white font-semibold"
                            : "border-pink-100 text-[#1f0a16] hover:border-pink-300 hover:bg-pink-50"
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}

                {selectedSlot && (
                  <button
                    onClick={() => setStep("details")}
                    className="mt-6 w-full bg-pink-500 text-white font-semibold py-3 rounded-full hover:bg-pink-600 transition-colors font-[family-name:var(--font-inter)]"
                  >
                    {t.booking.continue}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Step 3: Contact details */}
        {step === "details" && selectedService && selectedSlot && (
          <div>
            <button
              onClick={() => setStep("datetime")}
              className="flex items-center gap-1 text-sm text-pink-400 hover:text-pink-600 mb-5 font-[family-name:var(--font-inter)] transition-colors"
            >
              <ChevronLeft size={16} /> {t.booking.back}
            </button>

            <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 mb-6 space-y-1">
              <p className="text-sm font-[family-name:var(--font-inter)] text-[#1f0a16]">
                <span className="font-semibold">{t.booking.serviceLabel}:</span> {selectedService.name} — {formatPrice(selectedService.price_cents)}
              </p>
              <p className="text-sm font-[family-name:var(--font-inter)] text-[#1f0a16]">
                <span className="font-semibold">{t.booking.dateLabel}:</span>{" "}
                {format(new Date(selectedDate + "T12:00:00"), "EEEE, MMMM d, yyyy")}
              </p>
              <p className="text-sm font-[family-name:var(--font-inter)] text-[#1f0a16]">
                <span className="font-semibold">{t.booking.timeLabel}:</span> {selectedSlot.label}
              </p>
            </div>

            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#1f0a16] mb-5 flex items-center gap-2">
              <User size={20} className="text-pink-400" /> {t.booking.yourDetails}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#1f0a16] mb-1 font-[family-name:var(--font-inter)]">
                  {t.booking.fullName} <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-pink-100 rounded-xl px-4 py-3 text-sm font-[family-name:var(--font-inter)] focus:outline-none focus:border-pink-400 bg-white text-[#1f0a16]"
                  placeholder="Jane Smith"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1f0a16] mb-1 font-[family-name:var(--font-inter)]">
                  {t.booking.phone} <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-pink-100 rounded-xl px-4 py-3 text-sm font-[family-name:var(--font-inter)] focus:outline-none focus:border-pink-400 bg-white text-[#1f0a16]"
                  placeholder="+34 600 000 000"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1f0a16] mb-1 font-[family-name:var(--font-inter)]">
                  {t.booking.email} <span className="text-pink-400 font-normal">{t.booking.emailOptional}</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-pink-100 rounded-xl px-4 py-3 text-sm font-[family-name:var(--font-inter)] focus:outline-none focus:border-pink-400 bg-white text-[#1f0a16]"
                  placeholder="jane@example.com"
                />
              </div>

              {error && (
                <p className="text-sm text-red-500 font-[family-name:var(--font-inter)]">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-pink-500 text-white font-semibold py-3 rounded-full hover:bg-pink-600 transition-colors font-[family-name:var(--font-inter)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? t.booking.confirming : t.booking.confirmButton}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
