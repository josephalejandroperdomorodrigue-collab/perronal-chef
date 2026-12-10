import { foodKindOption, mealTypeLabel } from '../../data/nutrition/meal-context';
import {
  currentTime,
  formatDateLabel,
  formatGrams,
  formatKcal,
  inferMealType,
  mealEnergyKcal,
  todayIso,
} from './meal.utils';

describe('meal utils', () => {
  const reference = new Date(2026, 11, 9, 8, 5);

  it('calculates portion energy only when the label value exists', () => {
    expect(mealEnergyKcal({ amountGrams: 120, kcalPer100g: 350 })).toBe(420);
    expect(mealEnergyKcal({ amountGrams: 80, kcalPer100g: null })).toBeNull();
    expect(mealEnergyKcal({ amountGrams: 0, kcalPer100g: 350 })).toBe(0);
  });

  it('formats dates, times, grams and kcal in Spanish', () => {
    expect(todayIso(reference)).toBe('2026-12-09');
    expect(currentTime(reference)).toBe('08:05');
    expect(formatDateLabel('2026-12-09', reference)).toBe('Hoy');
    expect(formatDateLabel('2026-12-08', reference)).toBe('Ayer');
    expect(formatDateLabel('2025-01-15', reference)).toContain('2025');
    expect(formatGrams(200)).toBe('200 g');
    expect(formatKcal(1234)).toBe('1.234');
    expect(formatKcal(null)).toBe('—');
  });

  it('suggests a meal type from the local hour', () => {
    expect(inferMealType(new Date(2026, 11, 9, 8))).toBe('desayuno');
    expect(inferMealType(new Date(2026, 11, 9, 13))).toBe('comida');
    expect(inferMealType(new Date(2026, 11, 9, 18))).toBe('cena');
    expect(inferMealType(new Date(2026, 11, 9, 22))).toBe('snack');
  });

  it('labels meal types and links BARF to the raw-diet warning', () => {
    expect(mealTypeLabel('comida')).toBe('Comida principal');
    expect(foodKindOption('barf').sourceIds).toContain('wsava-raw');
    expect(foodKindOption('barf').warning).toContain('carne cruda');
    expect(foodKindOption('cocida').tone).toBe('warning');
  });
});
