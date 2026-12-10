import { Injectable } from '@angular/core';
import { Dog } from '../../core/models/dog.model';
import {
  ActivityKey,
  EnergyResult,
  HealthFlags,
} from '../../core/models/energy.model';
import {
  ADULT_MIN_AGE_MONTHS,
  IDEAL_BCS_MAX,
  IDEAL_BCS_MIN,
  METABOLIC_EXPONENT,
  RER_COEFFICIENT,
  activityFactor,
  ageEnergyReferenceForYears,
} from '../../data/nutrition/energy';
import { ageInMonths } from '../dogs/dog.utils';

/** Peso metabólico: kg^0,75. */
export function metabolicWeight(weightKg: number): number {
  return Math.pow(weightKg, METABOLIC_EXPONENT);
}

/** RER = 70 × kg^0,75 (NRC 2006). */
export function restingEnergyKcal(weightKg: number): number {
  return RER_COEFFICIENT * metabolicWeight(weightKg);
}

/** Energía diaria = factor FEDIAF × kg^0,75. */
export function factorEnergyKcal(weightKg: number, factor: number): number {
  return factor * metabolicWeight(weightKg);
}

@Injectable({ providedIn: 'root' })
export class EnergyService {
  /**
   * Evalúa si el perro entra en el alcance del MVP y, si entra,
   * devuelve RER, MER por actividad y la referencia por edad.
   *
   * No devuelve cifras cuando hay derivación veterinaria o datos
   * insuficientes: en esos casos solo explica el motivo.
   */
  assess(
    dog: Dog | null,
    activity: ActivityKey,
    flags: HealthFlags,
    reference: Date = new Date(),
  ): EnergyResult {
    if (!dog) {
      return this.empty('insufficient', [], ['Selecciona un perro para calcular.']);
    }

    const missingFields = this.missingFields(dog, reference);

    if (missingFields.length > 0) {
      return this.empty('insufficient', [], missingFields);
    }

    const months = ageInMonths(dog.birthDate, reference);
    const ageYears = Math.floor((months ?? 0) / 12);
    const reasons: string[] = [];

    if ((months ?? 0) < ADULT_MIN_AGE_MONTHS) {
      reasons.push(
        'Es un cachorro o aún está en crecimiento (menos de 12 meses).',
      );
    }

    if (dog.bcs < IDEAL_BCS_MIN || dog.bcs > IDEAL_BCS_MAX) {
      reasons.push(
        `La condición corporal es ${dog.bcs}/9; el rango ideal es 4–5.`,
      );
    }

    if (flags.gestationOrLactation && dog.sex === 'hembra') {
      reasons.push('Gestación o lactancia.');
    }

    if (flags.diseaseOrTherapeuticDiet) {
      reasons.push('Enfermedad diagnosticada o dieta terapéutica.');
    }

    if (flags.weightLossPlan) {
      reasons.push('Plan de pérdida de peso en curso.');
    }

    if (reasons.length > 0) {
      return this.empty('referral', reasons, []);
    }

    const factor = activityFactor(activity);
    const ageReference = ageEnergyReferenceForYears(ageYears);

    const rer = restingEnergyKcal(dog.weightKg);
    const merMin = factorEnergyKcal(dog.weightKg, factor.minKcalPerKg075);
    const merMax = factorEnergyKcal(dog.weightKg, factor.maxKcalPerKg075);
    const ageReferenceMin = factorEnergyKcal(
      dog.weightKg,
      ageReference.minKcalPerKg075,
    );
    const ageReferenceMax = factorEnergyKcal(
      dog.weightKg,
      ageReference.maxKcalPerKg075,
    );

    const warnings: string[] = [];

    if (ageYears > 7) {
      warnings.push(
        'Perro mayor de 7 años: FEDIAF propone una referencia de 80–120 kcal/kg^0,75 según la edad. La estimación por actividad puede no ser la más adecuada; consulta a tu veterinario.',
      );
    }

    if (factor.upperBoundOnly) {
      warnings.push(
        'La opción de tendencia a obesidad usa el límite superior ≤90 kcal/kg^0,75. No es un plan de pérdida de peso; si el perro ya tiene sobrepeso, consulta a un veterinario.',
      );
    }

    if (factor.maxKcalPerKg075 > factor.minKcalPerKg075) {
      warnings.push(
        'La alta actividad tiene un rango amplio. Ajusta la cantidad según su peso y su condición corporal, no solo según el nivel elegido.',
      );
    }

    return {
      status: 'ok',
      rerKcal: Math.round(rer),
      merMinKcal: Math.round(merMin),
      merMaxKcal: Math.round(merMax),
      factorMin: factor.minKcalPerKg075,
      factorMax: factor.maxKcalPerKg075,
      upperBoundOnly: factor.upperBoundOnly,
      activityLabel: factor.label,
      ageReference,
      ageReferenceKcalMin: Math.round(ageReferenceMin),
      ageReferenceKcalMax: Math.round(ageReferenceMax),
      warnings,
      reasons: [],
      missingFields: [],
    };
  }

  private missingFields(dog: Dog, reference: Date): string[] {
    const missing: string[] = [];

    if (
      !Number.isFinite(dog.weightKg) ||
      dog.weightKg < 0.5 ||
      dog.weightKg > 90
    ) {
      missing.push('Un peso válido entre 0,5 y 90 kg.');
    }

    if (!Number.isInteger(dog.bcs) || dog.bcs < 1 || dog.bcs > 9) {
      missing.push('Una condición corporal entera entre 1 y 9.');
    }

    if (ageInMonths(dog.birthDate, reference) === null) {
      missing.push('Una fecha de nacimiento válida y no futura.');
    }

    return missing;
  }

  private empty(
    status: 'referral' | 'insufficient',
    reasons: string[],
    missingFields: string[],
  ): EnergyResult {
    return {
      status,
      rerKcal: null,
      merMinKcal: null,
      merMaxKcal: null,
      factorMin: null,
      factorMax: null,
      upperBoundOnly: false,
      activityLabel: null,
      ageReference: null,
      ageReferenceKcalMin: null,
      ageReferenceKcalMax: null,
      warnings: [],
      reasons,
      missingFields,
    };
  }
}
