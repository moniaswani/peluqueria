export type ServiceCategory = "haircut" | "color" | "treatment" | "styling" | "other";

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  category: ServiceCategory;
  active: boolean;
}

export interface Booking {
  id: string;
  service_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  start_time: string; // ISO string
  end_time: string;   // ISO string
  status: "confirmed" | "cancelled";
  gcal_event_id: string | null;
  created_at: string;
}

export interface TimeSlot {
  start: string; // ISO string
  end: string;
  label: string; // e.g. "10:00 AM"
}

export interface AvailabilityResponse {
  slots: TimeSlot[];
  date: string;
}

export interface BookingRequest {
  service_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  start_time: string; // ISO string
}

export interface BookingConfirmation {
  booking_id: string;
  service_name: string;
  start_time: string;
  customer_name: string;
}
