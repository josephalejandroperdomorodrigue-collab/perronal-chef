import {
  ageInMonths,
  bodyCondition,
  calculateAgeLabel,
  formatWeight,
  sexLabel,
} from './dog.utils';

describe('dog utilities', () => {
  const reference = new Date('2026-12-09T12:00:00');

  it('calculates age in years and months', () => {
    expect(calculateAgeLabel('2020-01-15', reference)).toBe('6 años y 10 meses');
  });

  it('calculates age in months for puppies', () => {
    expect(calculateAgeLabel('2026-01-20', reference)).toBe('10 meses');
    expect(calculateAgeLabel('2025-12-09', reference)).toBe('1 año');
  });

  it('handles newborns, future and invalid dates', () => {
    expect(calculateAgeLabel('2026-12-05', reference)).toBe('Menos de 1 mes');
    expect(calculateAgeLabel('2027-01-01', reference)).toBe('Fecha futura');
    expect(calculateAgeLabel('no-es-fecha', reference)).toBe('Edad desconocida');
  });

  it('returns completed months for age validation', () => {
    expect(ageInMonths('2020-01-15', reference)).toBe(82);
    expect(ageInMonths('2026-12-05', reference)).toBe(0);
    expect(ageInMonths('2027-01-01', reference)).toBeNull();
    expect(ageInMonths('no-es-fecha', reference)).toBeNull();
  });

  it('classifies body condition on the 9-point scale', () => {
    expect(bodyCondition(2)).toEqual({ label: 'Bajo peso', tone: 'warning' });
    expect(bodyCondition(4)).toEqual({ label: 'Ideal', tone: 'success' });
    expect(bodyCondition(5)).toEqual({ label: 'Ideal', tone: 'success' });
    expect(bodyCondition(7)).toEqual({ label: 'Sobrepeso', tone: 'warning' });
    expect(bodyCondition(9)).toEqual({ label: 'Obesidad', tone: 'danger' });
  });

  it('formats weight and sex for Spanish UI', () => {
    expect(formatWeight(12.4)).toBe('12,4 kg');
    expect(formatWeight(7)).toBe('7,0 kg');
    expect(sexLabel('hembra')).toBe('Hembra');
    expect(sexLabel('macho')).toBe('Macho');
  });
});
