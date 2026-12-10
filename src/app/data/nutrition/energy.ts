import {
  ActivityKey,
  AgeEnergyReference,
} from '../../core/models/energy.model';

/**
 * Base de conocimiento del cálculo energético.
 *
 * Fuente principal:
 * FEDIAF, Nutritional Guidelines 2025, Annex 7.2.
 * - Tabla VII-6: MER de perros adultos según la edad.
 * - Tabla VII-7: DER según el nivel de actividad.
 *
 * Fórmula de reposo:
 * NRC 2006, RER = 70 × peso(kg)^0,75.
 *
 * Regla del proyecto: no se añaden factores, porcentajes ni valores
 * que no aparezcan en estas fuentes.
 */

export const RER_COEFFICIENT = 70;
export const METABOLIC_EXPONENT = 0.75;
export const ADULT_MIN_AGE_MONTHS = 12;
export const IDEAL_BCS_MIN = 4;
export const IDEAL_BCS_MAX = 5;

export interface ActivityFactor {
  value: ActivityKey;
  label: string;
  hint: string;
  minKcalPerKg075: number;
  maxKcalPerKg075: number;
  /** FEDIAF escribe "≤ 90" para perros propensos a obesidad. */
  upperBoundOnly: boolean;
}

export const ACTIVITY_FACTORS: readonly ActivityFactor[] = [
  {
    value: 'baja',
    label: 'Baja · menos de 1 h/día',
    hint: 'Paseos cortos con correa y mucho descanso. Factor FEDIAF: 95 kcal/kg^0,75.',
    minKcalPerKg075: 95,
    maxKcalPerKg075: 95,
    upperBoundOnly: false,
  },
  {
    value: 'moderada-baja',
    label: 'Moderada · 1–3 h, baja intensidad',
    hint: 'Paseos regulares y juego suave. Es el punto de partida habitual. Factor: 110.',
    minKcalPerKg075: 110,
    maxKcalPerKg075: 110,
    upperBoundOnly: false,
  },
  {
    value: 'moderada-alta',
    label: 'Moderada · 1–3 h, alta intensidad',
    hint: 'Juego intenso o ejercicio diario de mayor impacto. Factor: 125.',
    minKcalPerKg075: 125,
    maxKcalPerKg075: 125,
    upperBoundOnly: false,
  },
  {
    value: 'alta',
    label: 'Alta · 3–6 h o trabajo',
    hint: 'Trabajo, deporte canino o 3–6 h de actividad. Rango FEDIAF: 150–175.',
    minKcalPerKg075: 150,
    maxKcalPerKg075: 175,
    upperBoundOnly: false,
  },
  {
    value: 'obesidad',
    label: 'Tendencia a obesidad',
    hint: 'Perro con tendencia a ganar peso. FEDIAF usa ≤90 kcal/kg^0,75; requiere seguimiento.',
    minKcalPerKg075: 90,
    maxKcalPerKg075: 90,
    upperBoundOnly: true,
  },
];

/**
 * Tabla VII-6 de FEDIAF 2025. Se muestran los rangos entre paréntesis
 * de la tabla, no solo el valor central.
 */
export const AGE_ENERGY_REFERENCES: readonly AgeEnergyReference[] = [
  {
    label: '1–2 años',
    minKcalPerKg075: 125,
    maxKcalPerKg075: 140,
  },
  {
    label: '3–7 años',
    minKcalPerKg075: 95,
    maxKcalPerKg075: 130,
  },
  {
    label: 'Más de 7 años',
    minKcalPerKg075: 80,
    maxKcalPerKg075: 120,
  },
];

export function activityFactor(key: ActivityKey): ActivityFactor {
  return (
    ACTIVITY_FACTORS.find((factor) => factor.value === key) ??
    ACTIVITY_FACTORS[1]
  );
}

/**
 * Usa años cumplidos para elegir la banda de edad.
 * La tabla VII-6 separa 1–2 años, 3–7 años y mayores de 7.
 */
export function ageEnergyReferenceForYears(
  ageYears: number,
): AgeEnergyReference {
  if (ageYears <= 2) {
    return AGE_ENERGY_REFERENCES[0];
  }

  if (ageYears <= 7) {
    return AGE_ENERGY_REFERENCES[1];
  }

  return AGE_ENERGY_REFERENCES[2];
}
