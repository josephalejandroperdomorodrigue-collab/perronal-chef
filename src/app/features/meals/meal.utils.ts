import { Meal, MealType } from '../../core/models/meal.model';

function localIsoDate(reference: Date): string {
  const year = reference.getFullYear();
  const month = String(reference.getMonth() + 1).padStart(2, '0');
  const day = String(reference.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Fecha local de hoy en formato YYYY-MM-DD, sin usar UTC. */
export function todayIso(reference: Date = new Date()): string {
  return localIsoDate(reference);
}

/** Hora local actual en formato HH:mm. */
export function currentTime(reference: Date = new Date()): string {
  const hours = String(reference.getHours()).padStart(2, '0');
  const minutes = String(reference.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
}

function parseIsoDate(isoDate: string): Date | null {
  const date = new Date(`${isoDate}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Etiqueta legible de una fecha. "Hoy" y "Ayer" se calculan en hora local
 * para que el diario coincida con lo que ve la persona.
 */
export function formatDateLabel(
  isoDate: string,
  reference: Date = new Date(),
): string {
  if (isoDate === todayIso(reference)) {
    return 'Hoy';
  }

  const yesterday = new Date(reference);
  yesterday.setDate(yesterday.getDate() - 1);

  if (isoDate === todayIso(yesterday)) {
    return 'Ayer';
  }

  const date = parseIsoDate(isoDate);

  if (!date) {
    return isoDate;
  }

  return capitalize(
    new Intl.DateTimeFormat('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date),
  );
}

/** Energía de la porción según la etiqueta; null si no hay dato. */
export function mealEnergyKcal(
  meal: Pick<Meal, 'amountGrams' | 'kcalPer100g'>,
): number | null {
  if (
    !Number.isFinite(meal.amountGrams) ||
    !Number.isFinite(meal.kcalPer100g) ||
    meal.kcalPer100g === null ||
    meal.amountGrams < 0 ||
    meal.kcalPer100g < 0
  ) {
    return null;
  }

  return Math.round((meal.amountGrams / 100) * meal.kcalPer100g);
}

export function formatKcal(value: number | null): string {
  if (value === null) {
    return '—';
  }

  return new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatGrams(value: number): string {
  return `${new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 1,
  }).format(value)} g`;
}

/** Tipo de comida sugerido según la hora local. */
export function inferMealType(reference: Date = new Date()): MealType {
  const hour = reference.getHours();

  if (hour < 11) {
    return 'desayuno';
  }

  if (hour < 16) {
    return 'comida';
  }

  if (hour < 21) {
    return 'cena';
  }

  return 'snack';
}
