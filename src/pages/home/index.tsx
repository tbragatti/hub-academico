import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock3,
  LogOut,
  Plus,
  Settings2,
  UserCircle,
} from "lucide-react";

import { useAuth } from "../../contexts/auth";
import {
  getAcademicData,
  storeAcademicData,
  type AcademicData,
  type Course,
} from "../../services/academicData";
import {
  createRecurringCourseEvent,
  fetchUpcomingCalendarEvents,
  type CalendarEvent,
} from "../../services/googleCalendar";
import {
  CalendarEvents,
  type CalendarStatus,
} from "./components/CalendarEvents";
import { CourseDialog, type CourseFormData } from "./components/CourseDialog";
import { SemesterDialog } from "./components/SemesterDialog";
import { Stat } from "./components/Stat";
import { formatSchedule, getSemesterCountdown } from "./format";
import styles from "./styles.module.css";

export function HomePage() {
  const { logout, session } = useAuth();
  const [academicData, setAcademicData] = useState<AcademicData>(() =>
    getAcademicData(),
  );
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [calendarStatus, setCalendarStatus] =
    useState<CalendarStatus>("loading");
  const [isCourseFormOpen, setIsCourseFormOpen] = useState(false);
  const [isSemesterEditorOpen, setIsSemesterEditorOpen] = useState(false);

  useEffect(() => {
    storeAcademicData(academicData);
  }, [academicData]);

  useEffect(() => {
    if (!session?.accessToken) return;

    let isMounted = true;
    fetchUpcomingCalendarEvents(session.accessToken)
      .then((calendarEvents) => {
        if (!isMounted) return;
        setEvents(calendarEvents);
        setCalendarStatus("ready");
      })
      .catch(() => {
        if (isMounted) setCalendarStatus("error");
      });

    return () => {
      isMounted = false;
    };
  }, [session?.accessToken]);

  const totalAbsences = academicData.courses.reduce(
    (total, course) => total + course.absences,
    0,
  );
  const userInitial = useMemo(
    () =>
      session?.user.name?.trim().charAt(0).toUpperCase() ??
      session?.user.email.charAt(0).toUpperCase(),
    [session?.user.email, session?.user.name],
  );

  const updateAbsences = (courseId: string, amount: number) => {
    setAcademicData((current) => ({
      ...current,
      courses: current.courses.map((course) =>
        course.id === courseId
          ? { ...course, absences: Math.max(0, course.absences + amount) }
          : course,
      ),
    }));
  };

  const saveSemesterEnd = (semesterEnd: string) => {
    setAcademicData((current) => ({ ...current, semesterEnd }));
    setIsSemesterEditorOpen(false);
  };

  const createCourse = async (input: CourseFormData) => {
    if (!academicData.semesterEnd || !session?.accessToken) {
      throw new Error(
        "Defina a data de fim do semestre antes de cadastrar uma cadeira.",
      );
    }

    const calendarEventId = await createRecurringCourseEvent(
      session.accessToken,
      {
        ...input,
        semesterEnd: academicData.semesterEnd,
      },
    );
    const course: Course = {
      ...input,
      id: crypto.randomUUID(),
      absences: 0,
      calendarEventId,
    };

    setAcademicData((current) => ({
      ...current,
      courses: [...current.courses, course],
    }));
    setIsCourseFormOpen(false);
    setCalendarStatus("loading");
    fetchUpcomingCalendarEvents(session.accessToken)
      .then((calendarEvents) => {
        setEvents(calendarEvents);
        setCalendarStatus("ready");
      })
      .catch(() => setCalendarStatus("error"));
  };

  return (
    <main className={styles.page}>
      <section
        className={styles.dashboard}
        aria-label="Painel do Hub Acadêmico"
      >
        <aside className={styles.summaryPanel}>
          <div className={styles.account}>
            {session?.user.picture ? (
              <img
                className={styles.avatar}
                src={session.user.picture}
                alt=""
              />
            ) : (
              <span className={styles.avatarFallback}>{userInitial}</span>
            )}
            <div>
              <strong>{session?.user.name}</strong>
              <span>{session?.user.email}</span>
            </div>
            <button
              className={styles.iconButton}
              onClick={logout}
              title="Sair"
              aria-label="Sair"
              type="button"
            >
              <LogOut size={18} />
            </button>
          </div>

          <div className={styles.panelHeading}>
            <div>
              <p>Visão geral</p>
              <h1>Resumo do semestre</h1>
            </div>
            <button
              className={styles.iconButton}
              onClick={() => setIsSemesterEditorOpen(true)}
              title="Configurar semestre"
              aria-label="Configurar semestre"
              type="button"
            >
              <Settings2 size={18} />
            </button>
          </div>

          <div className={styles.statGrid}>
            <Stat
              label="Disciplinas ativas"
              value={String(academicData.courses.length)}
              icon={<BookOpen size={18} />}
            />
            <Stat
              label="Faltas no total"
              value={String(totalAbsences)}
              icon={<UserCircle size={18} />}
            />
            <Stat
              label="Semestre termina em"
              value={getSemesterCountdown(academicData.semesterEnd)}
              icon={<Clock3 size={18} />}
            />
          </div>

          <div className={styles.courseListHeader}>
            <h2>Suas disciplinas</h2>
            <span>{academicData.courses.length}</span>
          </div>
          {academicData.courses.length === 0 ? (
            <p className={styles.emptyText}>
              Adicione sua primeira disciplina para começar.
            </p>
          ) : (
            <ul className={styles.courseList}>
              {academicData.courses.map((course) => (
                <li key={course.id} className={styles.courseItem}>
                  <div>
                    <strong>{course.name}</strong>
                    <span>{formatSchedule(course)}</span>
                  </div>
                  <div
                    className={styles.absenceControls}
                    aria-label={`Faltas em ${course.name}`}
                  >
                    <button
                      onClick={() => updateAbsences(course.id, -1)}
                      aria-label="Remover falta"
                      type="button"
                    >
                      <ChevronDown size={15} />
                    </button>
                    <span>{course.absences}</span>
                    <button
                      onClick={() => updateAbsences(course.id, 1)}
                      aria-label="Adicionar falta"
                      type="button"
                    >
                      <ChevronUp size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className={styles.agendaPanel}>
          <header className={styles.agendaHeader}>
            <div>
              <p>Sua agenda</p>
              <h2>Próximas aulas</h2>
            </div>
            <button
              className={styles.primaryButton}
              onClick={() => setIsCourseFormOpen(true)}
              type="button"
            >
              <Plus size={18} /> Adicionar disciplina
            </button>
          </header>

          {!academicData.semesterEnd && (
            <div className={styles.setupNotice}>
              <CalendarDays size={20} />
              <div>
                <strong>Quando termina o seu semestre?</strong>
                <p>
                  Informe a data de término para podermos organizar suas aulas.
                </p>
              </div>
              <button
                onClick={() => setIsSemesterEditorOpen(true)}
                type="button"
              >
                Informar data
              </button>
            </div>
          )}
          <CalendarEvents status={calendarStatus} events={events} />
        </section>

      </section>

      {isSemesterEditorOpen && (
        <SemesterDialog
          currentValue={academicData.semesterEnd ?? ""}
          onClose={() => setIsSemesterEditorOpen(false)}
          onSave={saveSemesterEnd}
        />
      )}
      {isCourseFormOpen && (
        <CourseDialog
          disabled={!academicData.semesterEnd}
          onClose={() => setIsCourseFormOpen(false)}
          onSubmit={createCourse}
        />
      )}
    </main>
  );
}
