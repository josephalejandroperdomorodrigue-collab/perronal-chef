/**
 * Tipos del cálculo energético.
 *
 * La aplicación solo estima energía (RER/MER). No calcula proteínas,
 * grasas, minerales ni vitaminas, y no prescribe dietas.
 */

export type ActivityKey =
  | 'baja'
  | 'moderada-baja'
  | 'moderada-alta'
  | 'alta'
  | 'obesidad';

/** Condiciones que obligan a derivar a un veterinario. */
export interface HealthFlags {
  gestationOrLactation: boolean;
  diseaseOrTherapeuticDiet: boolean;
  weightLossPlan: boolean;
}

export interface AgeEnergyReference {
  label: string;
  minKcalPerKg075: number;
  maxKcalPerKg075: number;
}

export type EnergyStatus = 'ok' | 'referral' | 'insufficient';

export interface EnergyResult {
  status: EnergyStatus;
  rerKcal: number | null;
  merMinKcal: number | null;
  merMaxKcal: number | null;
  factorMin: number | null;
  factorMax: number | null;
  /** La tabla FEDIAF indica un límite superior (≤ 90 kcal/kg^0,75). */
  upperBoundOnly: boolean;
  activityLabel: string | null;
  ageReference: AgeEnergyReference | null;
  ageReferenceKcalMin: number | null;
  ageReferenceKcalMax: number | null;
  warnings: readonly string[];
  reasons: readonly string[];
  missingFields: readonly string[];
}
