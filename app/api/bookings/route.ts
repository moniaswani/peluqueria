import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { createCalendarEvent } from "@/lib/google-calendar";
import { BookingRequest } from "@/types";
import { addMinutes, parseISO } from "date-fns";

export async function POST(request: NextRequest) {
  let body: BookingRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { service_id, customer_name, customer_phone, customer_email, start_time } = body;

  // Basic validation
  if (!service_id || !customer_name || !customer_phone || !start_time) {
    return NextResponse.json({ error: "service_id, customer_name, customer_phone and start_time are required" }, { status: 400 });
  }

  if (!/^\+?[\d\s\-()]{7,20}$/.test(customer_phone)) {
    return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Fetch service
  const { data: service, error: serviceError } = await supabase
    .from("services")
    .select("id, name, duration_minutes, price_cents")
    .eq("id", service_id)
    .eq("active", true)
    .single();

  if (serviceError || !service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const startDate = parseISO(start_time);
  const endDate = addMinutes(startDate, service.duration_minutes);
  const end_time = endDate.toISOString();

  // Check for conflicts (race condition protection)
  const { data: conflicts } = await supabase
    .from("bookings")
    .select("id")
    .eq("status", "confirmed")
    .lt("start_time", end_time)
    .gt("end_time", start_time);

  if (conflicts && conflicts.length > 0) {
    return NextResponse.json(
      { error: "This time slot is no longer available. Please choose another." },
      { status: 409 }
    );
  }

  // Create booking in Supabase
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert({
      service_id,
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      customer_email: customer_email?.trim() || null,
      start_time,
      end_time,
      status: "confirmed",
    })
    .select()
    .single();

  if (bookingError || !booking) {
    // Unique constraint violation = race condition
    if (bookingError?.code === "23505") {
      return NextResponse.json(
        { error: "This time slot is no longer available. Please choose another." },
        { status: 409 }
      );
    }
    console.error("Booking insert error:", bookingError);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }

  // Create Google Calendar event
  let gcalEventId: string | null = null;
  try {
    gcalEventId = await createCalendarEvent({
      title: `${service.name} – ${customer_name}`,
      description: `Service: ${service.name}\nCustomer: ${customer_name}\nPhone: ${customer_phone}${customer_email ? `\nEmail: ${customer_email}` : ""}`,
      startIso: start_time,
      endIso: end_time,
    });

    // Save the calendar event ID back to the booking
    await supabase
      .from("bookings")
      .update({ gcal_event_id: gcalEventId })
      .eq("id", booking.id);
  } catch (gcalError) {
    const msg = gcalError instanceof Error ? gcalError.message : String(gcalError);
    console.error("Google Calendar error (booking still confirmed):", msg);
    return NextResponse.json({
      booking_id: booking.id,
      service_name: service.name,
      start_time,
      end_time,
      customer_name,
      gcal_error: process.env.NODE_ENV === "development" ? msg : undefined,
    });
  }

  return NextResponse.json({
    booking_id: booking.id,
    service_name: service.name,
    start_time,
    end_time,
    customer_name,
  });
}
