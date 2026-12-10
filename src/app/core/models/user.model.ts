/**
 * Usuario tal como se guarda en localStorage.
 * Incluye el hash y la sal; nunca se envía a la interfaz.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

/** Usuario seguro para mostrar en pantalla (sin datos de contraseña). */
export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  startedAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
