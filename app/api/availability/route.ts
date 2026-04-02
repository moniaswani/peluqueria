import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/availability";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");       // "YYYY-MM-DD"
  const serviceId = searchParams.get("service_id");

  if (!date || !serviceId) {
    return NextResponse.json({ error: "date and service_id are required" }, { status: 400 });
  }

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "date must be YYYY-MM-DD" }, { status: 400 });
  }

  // Reject past dates
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) {
    return NextResponse.json({ slots: [] });
  }

  // Look up service duration
  const supabase = getSupabaseAdmin();
  const { data: service, error } = await supabase
    .from("services")
    .select("duration_minutes")
    .eq("id", serviceId)
    .eq("active", true)
    .single();

  if (error || !service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  try {
    const slots = await getAvailableSlots(date, service.duration_minutes, serviceId);
    return NextResponse.json({ slots, date });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Availability error:", err);
    return NextResponse.json(
      { error: "Failed to fetch availability", detail: process.env.NODE_ENV === "development" ? message : undefined },
      { status: 500 }
    );
  }
}
