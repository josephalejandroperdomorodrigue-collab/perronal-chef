export type MealType = 'desayuno' | 'comida' | 'cena' | 'snack';

export type FoodKind = 'croquetas' | 'cocida' | 'barf';

/**
 * Comida registrada para un perro.
 *
 * `kcalPer100g` es opcional: se copia de la etiqueta del producto.
 * Cuando falta, la app registra la comida pero no inventa su energía.
 */
export interface Meal {
  id: string;
  userId: string;
  dogId: string;
  /** Fecha en formato ISO corto: YYYY-MM-DD. */
  date: string;
  /** Hora local en formato HH:mm. */
  time: string;
  mealType: MealType;
  foodKind: FoodKind;
  foodName: string;
  amountGrams: number;
  /** Energía metabolizable declarada por el fabricante, por 100 g. */
  kcalPer100g: number | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/** Datos que el formulario entrega al servicio. */
export type MealInput = Omit<Meal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;
