import { Injectable } from '@angular/core';
import type { Session } from '../domain/session';
import { SessionStore } from '../domain/session.store';

const KEY = 'concital.session';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isSession(value: unknown): value is Session {
  if (!isRecord(value) || !isRecord(value['user'])) return false;
  const { accessToken, refreshToken, user } = value;
  return [accessToken, refreshToken, user['id'], user['name']].every((field) => typeof field === 'string');
}

/** Guarda a sessão no localStorage. */
@Injectable()
export class LocalSessionStore extends SessionStore {
  read(): Session | null {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      return isSession(saved) ? saved : null;
    } catch {
      return null; // guardado por outra versão, ou armazenamento bloqueado
    }
  }

  write(session: Session | null): void {
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify(session));
      else localStorage.removeItem(KEY);
    } catch {
      // Sem armazenamento, a sessão dura enquanto o app estiver aberto.
    }
  }
}
