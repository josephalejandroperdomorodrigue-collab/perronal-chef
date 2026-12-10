import { FoodKind, MealType } from '../../core/models/meal.model';

/**
 * Catálogo de comidas y tipos de alimentación.
 *
 * No contiene valores nutricionales inventados. Las advertencias remiten
 * a las fuentes registradas en `sources.ts`.
 */

export interface MealTypeOption {
  value: MealType;
  label: string;
}

export interface FoodKindOption {
  value: FoodKind;
  label: string;
  shortLabel: string;
  hint: string;
  tone: 'neutral' | 'warning';
  warning: string;
  sourceIds: readonly string[];
}

export const MEAL_TYPE_OPTIONS: readonly MealTypeOption[] = [
  { value: 'desayuno', label: 'Desayuno' },
  { value: 'comida', label: 'Comida principal' },
  { value: 'cena', label: 'Cena' },
  { value: 'snack', label: 'Snack o premio' },
];

export const FOOD_KIND_OPTIONS: readonly FoodKindOption[] = [
  {
    value: 'croquetas',
    label: 'Croquetas o alimento seco comercial',
    shortLabel: 'Croquetas',
    hint: 'Registra la marca o el nombre que aparece en el envase.',
    tone: 'neutral',
    warning:
      'Revisa que el envase indique que es un alimento completo para la etapa de vida de tu perro. La app no verifica la suficiencia nutricional del producto.',
    sourceIds: ['fediaf-2025', 'wsava-guidelines'],
  },
  {
    value: 'cocida',
    label: 'Comida casera cocida',
    shortLabel: 'Cocida',
    hint: 'Comida preparada en casa con ingredientes cocidos.',
    tone: 'warning',
    warning:
      'Una receta casera no es automáticamente completa. Su suficiencia debe evaluarse con formulación profesional y las guías FEDIAF/WSAVA; la app no la calcula.',
    sourceIds: ['fediaf-2025', 'wsava-guidelines'],
  },
  {
    value: 'barf',
    label: 'BARF o alimentación con carne cruda',
    shortLabel: 'BARF',
    hint: 'Carne y otros ingredientes crudos.',
    tone: 'warning',
    warning:
      'Las dietas basadas en carne cruda tienen riesgos microbiológicos y nutricionales. WSAVA no las recomienda sin control veterinario y la app no valida su completitud.',
    sourceIds: ['wsava-raw', 'wsava-guidelines'],
  },
];

export function mealTypeLabel(type: MealType): string {
  return MEAL_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function foodKindOption(kind: FoodKind): FoodKindOption {
  return (
    FOOD_KIND_OPTIONS.find((option) => option.value === kind) ??
    FOOD_KIND_OPTIONS[0]
  );
}
