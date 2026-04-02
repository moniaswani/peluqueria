import { TimeSlot } from "@/types";
import { getEventsForDay } from "./google-calendar";
import { getSupabaseAdmin } from "./supabase";
import { format, addMinutes, parseISO, setHours, setMinutes, setSeconds } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

const TIMEZONE = process.env.SALON_TIMEZONE || "Europe/Madrid";

// Salon open hours (local time)
const OPEN_HOUR = 9;
const CLOSE_HOUR = 19;
const SLOT_INTERVAL_MINUTES = 30;

function overlaps(
  slotStart: Date,
  slotEnd: Date,
  busyStart: Date,
  busyEnd: Date
): boolean {
  return slotStart < busyEnd && slotEnd > busyStart;
}

export async function getAvailableSlots(
  dateIso: string,   // "YYYY-MM-DD"
  durationMinutes: number,
  serviceId: string
): Promise<TimeSlot[]> {
  // 1. Fetch Google Calendar events for the day (fail gracefully if not configured)
  let gcalEvents: { start: string; end: string }[] = [];
  try {
    gcalEvents = await getEventsForDay(dateIso);
  } catch (err) {
    console.warn("Google Calendar unavailable, falling back to Supabase bookings only:", err instanceof Error ? err.message : err);
  }

  // 2. Fetch existing confirmed bookings from Supabase for that day
  const supabase = getSupabaseAdmin();
  const dayStart = `${dateIso}T00:00:00`;
  const dayEnd = `${dateIso}T23:59:59`;

  const { data: existingBookings } = await supabase
    .from("bookings")
    .select("start_time, end_time")
    .eq("status", "confirmed")
    .gte("start_time", dayStart)
    .lte("start_time", dayEnd);

  // 3. Build busy intervals (combine both sources)
  const busyIntervals = [
    ...gcalEvents.map((e) => ({ start: parseISO(e.start), end: parseISO(e.end) })),
    ...(existingBookings || []).map((b) => ({
      start: parseISO(b.start_time),
      end: parseISO(b.end_time),
    })),
  ];

  // 4. Generate candidate slots in the salon's local timezone
  const zonedDate = toZonedTime(new Date(`${dateIso}T12:00:00Z`), TIMEZONE);
  let cursor = setSeconds(setMinutes(setHours(zonedDate, OPEN_HOUR), 0), 0);
  const closeTime = setSeconds(setMinutes(setHours(zonedDate, CLOSE_HOUR), 0), 0);

  const slots: TimeSlot[] = [];
  const now = toZonedTime(new Date(), TIMEZONE);

  while (cursor < closeTime) {
    const slotEnd = addMinutes(cursor, durationMinutes);
    if (slotEnd > closeTime) break;

    // Skip past slots
    if (cursor > now) {
      const utcStart = fromZonedTime(cursor, TIMEZONE);
      const utcEnd = fromZonedTime(slotEnd, TIMEZONE);

      const isBusy = busyIntervals.some((b) =>
        overlaps(utcStart, utcEnd, b.start, b.end)
      );

      if (!isBusy) {
        slots.push({
          start: utcStart.toISOString(),
          end: utcEnd.toISOString(),
          label: format(cursor, "h:mm a"),
        });
      }
    }

    cursor = addMinutes(cursor, SLOT_INTERVAL_MINUTES);
  }

  return slots;
}
