import { useState } from 'react';

export const SAVE_STATUS = {
  IDLE: 'idle',
  SAVING: 'saving',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

type SaveStatusKind = (typeof SAVE_STATUS)[keyof typeof SAVE_STATUS];

export interface SaveStatus {
  kind: SaveStatusKind;
  message: string;
}

const IDLE: SaveStatus = { kind: SAVE_STATUS.IDLE, message: '' };

/**
 * Estado de guardado compartido por todos los editores.
 * `run` ejecuta la tarea y traduce excepciones a mensajes de error.
 */
export function useSaveStatus() {
  const [status, setStatus] = useState<SaveStatus>(IDLE);

  const run = async (task: () => Promise<string>): Promise<boolean> => {
    setStatus({ kind: SAVE_STATUS.SAVING, message: '' });
    try {
      const message = await task();
      setStatus({ kind: SAVE_STATUS.SUCCESS, message });
      return true;
    } catch (error: unknown) {
      setStatus({ kind: SAVE_STATUS.ERROR, message: error instanceof Error ? error.message : 'Something went wrong.' });
      return false;
    }
  };

  const fail = (message: string) => setStatus({ kind: SAVE_STATUS.ERROR, message });
  const reset = () => setStatus(IDLE);

  return { status, run, fail, reset };
}
