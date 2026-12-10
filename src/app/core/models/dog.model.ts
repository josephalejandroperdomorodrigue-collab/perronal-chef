export type DogSex = 'macho' | 'hembra';

/**
 * Perro tal como se guarda en localStorage.
 * Pertenece a un usuario mediante `userId`.
 */
export interface Dog {
  id: string;
  userId: string;
  name: string;
  breed: string;
  sex: DogSex;
  /** Fecha en formato ISO corto: YYYY-MM-DD. */
  birthDate: string;
  weightKg: number;
  /** Condición corporal en escala de 9 puntos (WSAVA). */
  bcs: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/** Datos que el formulario entrega al servicio. */
export type DogInput = Omit<Dog, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;
