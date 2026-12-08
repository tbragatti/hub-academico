import { useState } from "react";

import styles from "../styles.module.css";
import { Dialog } from "./Dialog";

export function SemesterDialog({
  currentValue,
  onClose,
  onSave,
}: {
  currentValue: string;
  onClose: () => void;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(currentValue);
  return (
    <Dialog title="Quando termina o semestre?" onClose={onClose}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          if (value) onSave(value);
        }}
      >
        <label>
          Data de término
          <input
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
            autoFocus
          />
        </label>
        <p className={styles.dialogHint}>
          Suas aulas serão adicionadas à agenda até essa data.
        </p>
        <div className={styles.formActions}>
          <button type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className={styles.primaryButton} type="submit">
            Salvar data de término
          </button>
        </div>
      </form>
    </Dialog>
  );
}
