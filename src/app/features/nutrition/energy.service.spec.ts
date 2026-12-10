import { TestBed } from '@angular/core/testing';
import { Dog } from '../../core/models/dog.model';
import { HealthFlags } from '../../core/models/energy.model';
import { EnergyService, restingEnergyKcal } from './energy.service';

const REFERENCE = new Date('2026-12-09T12:00:00');

const NO_FLAGS: HealthFlags = {
  gestationOrLactation: false,
  diseaseOrTherapeuticDiet: false,
  weightLossPlan: false,
};

function dog(overrides: Partial<Dog> = {}): Dog {
  return {
    id: 'dog-1',
    userId: 'user-1',
    name: 'Luna',
    breed: 'Mestiza',
    sex: 'hembra',
    birthDate: '2020-01-15',
    weightKg: 12.4,
    bcs: 5,
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('EnergyService', () => {
  let service: EnergyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EnergyService);
  });

  it('calculates RER with 70 × kg^0.75', () => {
    expect(restingEnergyKcal(10)).toBeCloseTo(393.64, 1);

    const result = service.assess(
      dog(),
      'moderada-baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(result.status).toBe('ok');
    expect(result.rerKcal).toBe(463);
  });

  it('uses the FEDIAF activity factor and returns a single value when it is fixed', () => {
    const result = service.assess(
      dog(),
      'moderada-baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(result.factorMin).toBe(110);
    expect(result.factorMax).toBe(110);
    expect(result.merMinKcal).toBe(727);
    expect(result.merMaxKcal).toBe(727);
    expect(result.activityLabel).toContain('Moderada');
  });

  it('returns a range for high activity and an upper bound for obesity-prone dogs', () => {
    const high = service.assess(dog(), 'alta', NO_FLAGS, REFERENCE);

    expect(high.merMinKcal).toBe(991);
    expect(high.merMaxKcal).toBe(1156);
    expect(high.upperBoundOnly).toBe(false);

    const obese = service.assess(dog(), 'obesidad', NO_FLAGS, REFERENCE);

    expect(obese.merMinKcal).toBe(595);
    expect(obese.merMaxKcal).toBe(595);
    expect(obese.upperBoundOnly).toBe(true);
    expect(obese.warnings.join(' ')).toContain(
      'No es un plan de pérdida de peso',
    );
  });

  it('shows the age reference without adding it to the MER', () => {
    const result = service.assess(
      dog(),
      'moderada-baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(result.ageReference?.label).toBe('3–7 años');
    expect(result.ageReferenceKcalMin).toBe(628);
    expect(result.ageReferenceKcalMax).toBe(859);
  });

  it('derives puppies and out-of-range BCS to a veterinarian', () => {
    const puppy = service.assess(
      dog({ birthDate: '2026-06-09' }),
      'moderada-baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(puppy.status).toBe('referral');
    expect(puppy.rerKcal).toBeNull();
    expect(puppy.reasons.join(' ')).toContain('menos de 12 meses');

    const overweight = service.assess(
      dog({ bcs: 6 }),
      'moderada-baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(overweight.status).toBe('referral');
    expect(overweight.reasons.join(' ')).toContain('4–5');
  });

  it('derives gestation, disease and weight-loss plans', () => {
    const gestation = service.assess(
      dog(),
      'moderada-baja',
      { ...NO_FLAGS, gestationOrLactation: true },
      REFERENCE,
    );

    expect(gestation.status).toBe('referral');
    expect(gestation.reasons.join(' ')).toContain('Gestación');

    const disease = service.assess(
      dog(),
      'moderada-baja',
      { ...NO_FLAGS, diseaseOrTherapeuticDiet: true },
      REFERENCE,
    );

    expect(disease.status).toBe('referral');
    expect(disease.reasons.join(' ')).toContain('Enfermedad');

    const weightLoss = service.assess(
      dog(),
      'moderada-baja',
      { ...NO_FLAGS, weightLossPlan: true },
      REFERENCE,
    );

    expect(weightLoss.status).toBe('referral');
    expect(weightLoss.reasons.join(' ')).toContain('pérdida de peso');
  });

  it('does not apply gestation to male dogs', () => {
    const result = service.assess(
      dog({ sex: 'macho' }),
      'moderada-baja',
      { ...NO_FLAGS, gestationOrLactation: true },
      REFERENCE,
    );

    expect(result.status).toBe('ok');
  });

  it('returns insufficient data when required fields are missing or invalid', () => {
    expect(
      service.assess(dog({ weightKg: 0 }), 'moderada-baja', NO_FLAGS, REFERENCE)
        .status,
    ).toBe('insufficient');
    expect(
      service.assess(dog({ bcs: 0 }), 'moderada-baja', NO_FLAGS, REFERENCE)
        .status,
    ).toBe('insufficient');
    expect(
      service.assess(
        dog({ birthDate: '2999-01-01' }),
        'moderada-baja',
        NO_FLAGS,
        REFERENCE,
      ).status,
    ).toBe('insufficient');
    expect(
      service.assess(null, 'moderada-baja', NO_FLAGS, REFERENCE).status,
    ).toBe('insufficient');
  });

  it('warns about senior dogs but still calculates', () => {
    const result = service.assess(
      dog({ birthDate: '2015-01-15' }),
      'baja',
      NO_FLAGS,
      REFERENCE,
    );

    expect(result.status).toBe('ok');
    expect(result.ageReference?.label).toBe('Más de 7 años');
    expect(result.warnings.join(' ')).toContain('mayor de 7 años');
  });
});
