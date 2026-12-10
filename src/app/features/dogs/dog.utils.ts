import { DogSex } from '../../core/models/dog.model';

export type BcsTone = 'success' | 'warning' | 'danger';

export interface BcsCategory {
  label: string;
  tone: BcsTone;
}

/**
 * Meses cumplidos desde la fecha de nacimiento.
 * Devuelve un número negativo para fechas futuras y null si la fecha
 * no se puede interpretar. No usa la zona horaria del navegador.
 */
function monthsSince(birthDate: string, reference: Date): number | null {
  const birth = new Date(`${birthDate}T00:00:00`);

  if (Number.isNaN(birth.getTime())) {
    return null;
  }

  let months =
    (reference.getFullYear() - birth.getFullYear()) * 12 +
    (reference.getMonth() - birth.getMonth());

  if (reference.getDate() < birth.getDate()) {
    months -= 1;
  }

  return months;
}

/**
 * Edad en meses cumplidos. Devuelve null para fechas inválidas o futuras.
 * Es la base de las validaciones de edad adulta de la calculadora.
 */
export function ageInMonths(
  birthDate: string,
  reference: Date = new Date(),
): number | null {
  const months = monthsSince(birthDate, reference);

  return months === null || months < 0 ? null : months;
}

/**
 * Calcula la edad legible a partir de la fecha de nacimiento.
 * No usa la zona horaria del navegador para evitar un día de diferencia.
 */
export function calculateAgeLabel(birthDate: string, reference: Date = new Date()): string {
  const months = monthsSince(birthDate, reference);

  if (months === null) {
    return 'Edad desconocida';
  }

  if (months < 0) {
    return 'Fecha futura';
  }

  if (months === 0) {
    return 'Menos de 1 mes';
  }

  if (months < 12) {
    return `${months} ${months === 1 ? 'mes' : 'meses'}`;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const yearsLabel = `${years} ${years === 1 ? 'año' : 'años'}`;

  if (remainingMonths === 0) {
    return yearsLabel;
  }

  return `${yearsLabel} y ${remainingMonths} ${
    remainingMonths === 1 ? 'mes' : 'meses'
  }`;
}

/**
 * Interpretación de la escala de condición corporal de 9 puntos.
 * Es una referencia de cribado, no un diagnóstico.
 */
export function bodyCondition(bcs: number): BcsCategory {
  if (bcs <= 3) {
    return { label: 'Bajo peso', tone: 'warning' };
  }

  if (bcs <= 5) {
    return { label: 'Ideal', tone: 'success' };
  }

  if (bcs <= 7) {
    return { label: 'Sobrepeso', tone: 'warning' };
  }

  return { label: 'Obesidad', tone: 'danger' };
}

export function formatWeight(weightKg: number): string {
  return `${weightKg.toFixed(1).replace('.', ',')} kg`;
}

export function sexLabel(sex: DogSex): string {
  return sex === 'macho' ? 'Macho' : 'Hembra';
}

/** Texto corto para las 9 opciones del formulario. */
export const BCS_OPTIONS: readonly { value: number; label: string }[] = [
  { value: 1, label: '1 · Emaciado' },
  { value: 2, label: '2 · Muy delgado' },
  { value: 3, label: '3 · Delgado' },
  { value: 4, label: '4 · Ligeramente bajo' },
  { value: 5, label: '5 · Ideal' },
  { value: 6, label: '6 · Ligeramente alto' },
  { value: 7, label: '7 · Sobrepeso' },
  { value: 8, label: '8 · Obesidad' },
  { value: 9, label: '9 · Obesidad severa' },
];
