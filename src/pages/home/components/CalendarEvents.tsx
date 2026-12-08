import { CalendarDays } from "lucide-react";

import type { CalendarEvent } from "../../../services/googleCalendar";
import { formatEventDate } from "../format";
import styles from "../styles.module.css";

export type CalendarStatus = "loading" | "ready" | "error";

export function CalendarEvents({
  status,
  events,
}: {
  status: CalendarStatus;
  events: CalendarEvent[];
}) {
  if (status === "loading")
    return (
      <p className={styles.calendarMessage}>
        Buscando seus próximos compromissos...
      </p>
    );
  if (status === "error")
    return (
      <p className={styles.calendarMessage}>
        Não conseguimos carregar seus compromissos. Saia e entre novamente para
        atualizar a permissão da agenda.
      </p>
    );
  if (events.length === 0)
    return (
      <p className={styles.calendarMessage}>
        Você não tem compromissos próximos.
      </p>
    );

  return (
    <ol className={styles.eventList}>
      {events.map((event) => (
        <li key={event.id}>
          <CalendarDays size={18} />
          <div>
            <strong>{event.summary}</strong>
            <time dateTime={event.start}>{formatEventDate(event.start)}</time>
          </div>
        </li>
      ))}
    </ol>
  );
}
