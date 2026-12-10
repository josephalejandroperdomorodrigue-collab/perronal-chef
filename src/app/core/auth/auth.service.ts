import { computed, inject, Injectable, signal } from '@angular/core';
import {
  AuthenticatedUser,
  LoginInput,
  RegisterInput,
  Session,
  User,
} from '../models/user.model';
import { STORAGE_KEYS, StorageService } from '../storage/storage.service';

export type AuthErrorCode =
  | 'duplicate-email'
  | 'invalid-credentials'
  | 'storage';

export class AuthError extends Error {
  constructor(
    readonly code: AuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Autenticación simulada para el proyecto académico.
 *
 * - Guarda usuarios en localStorage.
 * - Nunca guarda la contraseña en texto plano: usa una sal + hash.
 * - NO es autenticación de producción: no hay servidor, tokens,
 *   recuperación de cuenta ni protección real contra ataques.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);

  readonly currentUser = signal<AuthenticatedUser | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  constructor() {
    this.restoreSession();
  }

  async register(input: RegisterInput): Promise<AuthenticatedUser> {
    const email = this.normalizeEmail(input.email);
    const users = this.readUsers();

    if (users.some((user) => user.email === email)) {
      throw new AuthError(
        'duplicate-email',
        'Ya existe una cuenta con este correo electrónico.',
      );
    }

    const passwordSalt = this.createSalt();
    const passwordHash = await this.hashPassword(input.password, passwordSalt);

    const user: User = {
      id: this.createId(),
      name: input.name.trim(),
      email,
      passwordHash,
      passwordSalt,
      createdAt: new Date().toISOString(),
    };

    const saved = this.storage.write<User[]>(STORAGE_KEYS.users, [...users, user]);

    if (!saved) {
      throw new AuthError(
        'storage',
        'No se pudo guardar la cuenta. Revisa el espacio disponible del navegador.',
      );
    }

    this.startSession(user);
    return this.toPublicUser(user);
  }

  async login(input: LoginInput): Promise<AuthenticatedUser> {
    const email = this.normalizeEmail(input.email);
    const user = this.readUsers().find((candidate) => candidate.email === email);

    if (!user) {
      throw new AuthError(
        'invalid-credentials',
        'Correo o contraseña incorrectos. Verifica los datos e inténtalo de nuevo.',
      );
    }

    const passwordHash = await this.hashPassword(input.password, user.passwordSalt);

    if (passwordHash !== user.passwordHash) {
      throw new AuthError(
        'invalid-credentials',
        'Correo o contraseña incorrectos. Verifica los datos e inténtalo de nuevo.',
      );
    }

    this.startSession(user);
    return this.toPublicUser(user);
  }

  logout(): void {
    this.storage.remove(STORAGE_KEYS.session);
    this.currentUser.set(null);
  }

  private restoreSession(): void {
    const session = this.storage.read<Session>(STORAGE_KEYS.session);

    if (!session) {
      return;
    }

    const user = this.readUsers().find((candidate) => candidate.id === session.userId);

    if (!user) {
      this.storage.remove(STORAGE_KEYS.session);
      return;
    }

    this.currentUser.set(this.toPublicUser(user));
  }

  private startSession(user: User): void {
    const session: Session = {
      userId: user.id,
      startedAt: new Date().toISOString(),
    };

    this.storage.write<Session>(STORAGE_KEYS.session, session);
    this.currentUser.set(this.toPublicUser(user));
  }

  private readUsers(): User[] {
    return this.storage.read<User[]>(STORAGE_KEYS.users) ?? [];
  }

  private toPublicUser(user: User): AuthenticatedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private createId(): string {
    return (
      globalThis.crypto?.randomUUID?.() ??
      `user-${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
  }

  private createSalt(): string {
    const bytes = new Uint8Array(16);

    if (globalThis.crypto?.getRandomValues) {
      globalThis.crypto.getRandomValues(bytes);
    } else {
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Math.floor(Math.random() * 256);
      }
    }

    return this.toHex(bytes.buffer);
  }

  private async hashPassword(password: string, salt: string): Promise<string> {
    const value = `${salt}:${password}`;

    if (globalThis.crypto?.subtle) {
      const data = new TextEncoder().encode(value);
      const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
      return `sha256:${this.toHex(digest)}`;
    }

    // Respaldo para entornos de prueba sin Web Crypto.
    // Es un hash de demostración, no criptográfico.
    return `demo:${this.fallbackHash(value)}`;
  }

  private toHex(buffer: ArrayBufferLike): string {
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  private fallbackHash(value: string): string {
    let hash = 0x811c9dc5;

    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }

    return (hash >>> 0).toString(16);
  }
}
