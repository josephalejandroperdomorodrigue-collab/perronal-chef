import { Injectable } from '@angular/core';

/**
 * Claves versionadas.
 *
 * El prefijo "v1" permite cambiar el formato de los datos en el futuro
 * sin pisar la información de versiones anteriores.
 */
export const STORAGE_KEYS = {
  users: 'users',
  session: 'session',
  dogs: 'dogs',
  meals: 'meals',
} as const;

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly prefix = 'perronalchef:v1:';

  read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  write<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch {
      // El navegador puede bloquear localStorage en modo privado.
    }
  }

  /** Elimina solo los datos de Perronal Chef, no todo el localStorage. */
  clearAppData(): void {
    try {
      const keys: string[] = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key?.startsWith(this.prefix)) {
          keys.push(key);
        }
      }
      for (const key of keys) {
        localStorage.removeItem(key);
      }
    } catch {
      // Sin acceso a localStorage.
    }
  }
}
