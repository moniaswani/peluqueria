import { google } from "googleapis";

const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID!;
const TIMEZONE = process.env.SALON_TIMEZONE || "Europe/Madrid";

function getCalendarClient() {
  const keyJson = Buffer.from(
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY!,
    "base64"
  ).toString("utf-8");
  const key = JSON.parse(keyJson);

  const auth = new google.auth.GoogleAuth({
    credentials: key,
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return google.calendar({ version: "v3", auth });
}

/** Returns all events on the given day (as ISO strings). */
export async function getEventsForDay(dateIso: string): Promise<{ start: string; end: string }[]> {
  const calendar = getCalendarClient();

  // Build start/end of the day in the salon's timezone
  const dayStart = new Date(`${dateIso}T00:00:00`);
  const dayEnd = new Date(`${dateIso}T23:59:59`);

  const res = await calendar.events.list({
    calendarId: CALENDAR_ID,
    timeMin: dayStart.toISOString(),
    timeMax: dayEnd.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    timeZone: TIMEZONE,
  });

  const events = res.data.items || [];

  return events
    .filter((e) => e.status !== "cancelled" && e.start?.dateTime && e.end?.dateTime)
    .map((e) => ({
      start: e.start!.dateTime!,
      end: e.end!.dateTime!,
    }));
}

/** Creates a calendar event and returns its ID. */
export async function createCalendarEvent(params: {
  title: string;
  description: string;
  startIso: string;
  endIso: string;
}): Promise<string> {
  const calendar = getCalendarClient();

  const res = await calendar.events.insert({
    calendarId: CALENDAR_ID,
    requestBody: {
      summary: params.title,
      description: params.description,
      start: { dateTime: params.startIso, timeZone: TIMEZONE },
      end: { dateTime: params.endIso, timeZone: TIMEZONE },
      reminders: {
        useDefault: false,
        overrides: [{ method: "email", minutes: 24 * 60 }],
      },
    },
  });

  return res.data.id!;
}

/** Deletes a calendar event by ID. */
export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const calendar = getCalendarClient();
  await calendar.events.delete({ calendarId: CALENDAR_ID, eventId });
}
