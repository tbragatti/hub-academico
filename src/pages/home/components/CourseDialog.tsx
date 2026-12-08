import { useState } from "react";

import type { Course } from "../../../services/academicData";
import { WEEKDAYS } from "../format";
import styles from "../styles.module.css";
import { Dialog } from "./Dialog";

export type CourseFormData = Pick<
  Course,
  "name" | "weekdays" | "startTime" | "durationMinutes"
>;

export function CourseDialog({
  disabled,
  onClose,
  onSubmit,
}: {
  disabled: boolean;
  onClose: () => void;
  onSubmit: (data: CourseFormData) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [startTime, setStartTime] = useState("08:00");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || weekdays.length === 0) {
      setError("Informe o nome e ao menos um dia de aula.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        weekdays,
        startTime,
        durationMinutes,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível cadastrar a cadeira.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog title="Adicionar disciplina" onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <label>
          Nome da disciplina
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Cálculo I"
            autoFocus
          />
        </label>
        <fieldset>
          <legend>Em quais dias você tem aula?</legend>
          <div className={styles.weekdays}>
            {WEEKDAYS.map((day) => (
              <label key={day.value}>
                <input
                  type="checkbox"
                  checked={weekdays.includes(day.value)}
                  onChange={() =>
                    setWeekdays((current) =>
                      current.includes(day.value)
                        ? current.filter((value) => value !== day.value)
                        : [...current, day.value],
                    )
                  }
                />
                <span>{day.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.formRow}>
          <label>
            Horário de início
            <input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
            />
          </label>
          <label>
            Duração da aula (minutos)
            <input
              type="number"
              min="15"
              step="15"
              value={durationMinutes}
              onChange={(event) =>
                setDurationMinutes(Number(event.target.value))
              }
            />
          </label>
        </div>
        {disabled && (
          <p className={styles.formError}>
            Informe primeiro quando o semestre termina.
          </p>
        )}
        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <button type="button" onClick={onClose}>
            Cancelar
          </button>
          <button
            className={styles.primaryButton}
            disabled={disabled || isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Adicionando..." : "Adicionar à agenda"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
