const CALENDAR_EVENTS_URL =
  'https://www.googleapis.com/calendar/v3/calendars/primary/events'

export type CalendarEvent = {
  id: string
  summary: string
  start: string
  end?: string
  htmlLink?: string
}

export type NewCalendarCourse = {
  name: string
  weekdays: number[]
  startTime: string
  durationMinutes: number
  semesterEnd: string
}

export async function fetchUpcomingCalendarEvents(accessToken: string): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({
    maxResults: '8',
    orderBy: 'startTime',
    singleEvents: 'true',
    timeMin: new Date().toISOString(),
  })

  const response = await fetch(
    `${CALENDAR_EVENTS_URL}?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )

  if (!response.ok) {
    throw new Error('Não foi possível carregar os eventos do Google Agenda.')
  }

  const data = await response.json() as {
    items?: Array<{
      id: string
      summary?: string
      start?: { dateTime?: string; date?: string }
      end?: { dateTime?: string; date?: string }
      htmlLink?: string
    }>
  }

  return (data.items ?? []).map((event) => ({
    id: event.id,
    summary: event.summary ?? 'Sem título',
    start: event.start?.dateTime ?? event.start?.date ?? '',
    end: event.end?.dateTime ?? event.end?.date,
    htmlLink: event.htmlLink,
  }))
}

export async function createRecurringCourseEvent(
  accessToken: string,
  course: NewCalendarCourse,
): Promise<string> {
  const firstClass = getFirstClassDate(course.weekdays, course.startTime)
  const end = new Date(firstClass.getTime() + course.durationMinutes * 60_000)
  const until = new Date(`${course.semesterEnd}T23:59:59`).toISOString()
    .replaceAll('-', '')
    .replaceAll(':', '')
    .replace('.000', '')

  const response = await fetch(
    CALENDAR_EVENTS_URL,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: course.name,
        description: 'Aula criada pelo Hub Acadêmico.',
        start: {
          dateTime: firstClass.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: end.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        recurrence: [
          `RRULE:FREQ=WEEKLY;BYDAY=${course.weekdays.map(toGoogleWeekday).join(',')};UNTIL=${until}`,
        ],
      }),
    },
  )

  if (!response.ok) {
    throw new Error('Não foi possível criar a aula no Google Agenda. Entre novamente e tente de novo.')
  }

  const data = await response.json() as { id?: string }

  if (!data.id) {
    throw new Error('O Google Agenda não retornou o identificador da aula.')
  }

  return data.id
}

function getFirstClassDate(weekdays: number[], startTime: string) {
  const [hours, minutes] = startTime.split(':').map(Number)
  const now = new Date()
  const candidates = weekdays.map((weekday) => {
    const date = new Date(now)
    date.setHours(hours, minutes, 0, 0)
    date.setDate(now.getDate() + (weekday - now.getDay() + 7) % 7)
    if (date <= now) date.setDate(date.getDate() + 7)
    return date
  })

  return candidates.sort((first, second) => first.getTime() - second.getTime())[0]
}

function toGoogleWeekday(weekday: number) {
  return ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][weekday]
}
