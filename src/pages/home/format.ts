import type { Course } from "../../services/academicData";

export const WEEKDAYS = [
  { value: 1, label: "Seg" },
  { value: 2, label: "Ter" },
  { value: 3, label: "Qua" },
  { value: 4, label: "Qui" },
  { value: 5, label: "Sex" },
  { value: 6, label: "Sáb" },
  { value: 0, label: "Dom" },
];

export function getSemesterCountdown(semesterEnd: string | null) {
  if (!semesterEnd) return "Definir";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(`${semesterEnd}T00:00:00`);
  const days = Math.ceil((end.getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return "Encerrado";
  if (days === 0) return "Hoje";
  return `${days} dias`;
}

export function formatSchedule(course: Course) {
  return `${course.weekdays.map((day) => WEEKDAYS.find((weekday) => weekday.value === day)?.label).join(", ")} · ${course.startTime}`;
}

export function formatEventDate(value: string) {
  if (!value) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: value.includes("T") ? "short" : undefined,
  }).format(new Date(value));
}
