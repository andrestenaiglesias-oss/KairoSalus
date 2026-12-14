import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";

// The workspace connector each student consents to with their own Microsoft account.
const CONNECTOR_ID = "6b1062be7ddc24305f638e9f";
const GRAPH = "https://graph.microsoft.com/v1.0";

// Microsoft returns naive UTC date-times when the UTC preference is sent; make them real ISO strings.
function toISO(value) {
  if (!value) return null;
  const clean = value.replace(/\.\d+/, "");
  return /(Z|[+-]\d{2}:\d{2})$/.test(clean) ? clean : `${clean}Z`;
}

// The signed-in student's own Microsoft 365 calendar (the one Microsoft Teams shows), next 7 days.
export const getMyTeamsCalendar = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const connection = await context
      .getBase44()
      .asServiceRole.connectors.getCurrentAppUserConnection(CONNECTOR_ID)
      .catch((error) => {
        if (error?.status === 404) return null; // not connected, or access revoked
        throw error;
      });

    if (!connection) return { connected: false, events: [] };

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 7);

    const query = new URLSearchParams({
      startDateTime: start.toISOString(),
      endDateTime: end.toISOString(),
      $select: "id,subject,start,end,isAllDay,location,webLink",
      $top: "50",
    });

    const response = await fetch(`${GRAPH}/me/calendarView?${query}`, {
      headers: {
        Authorization: `Bearer ${connection.accessToken}`,
        Prefer: 'outlook.timezone="UTC"',
      },
    });
    if (!response.ok) throw new Error(`Microsoft Graph ${response.status}`);

    const data = await response.json();
    const events = (data.value ?? [])
      .map((event) => ({
        id: event.id,
        subject: event.subject || "Untitled event",
        start: toISO(event.start?.dateTime),
        end: toISO(event.end?.dateTime),
        allDay: Boolean(event.isAllDay),
        location: event.location?.displayName || "",
        webLink: event.webLink || "",
      }))
      .filter((event) => event.start)
      .sort((a, b) => a.start.localeCompare(b.start));

    return { connected: true, events };
  });