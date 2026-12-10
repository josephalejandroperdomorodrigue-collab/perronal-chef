import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ActivityKey,
  EnergyResult,
  HealthFlags,
} from '../../../core/models/energy.model';
import { ACTIVITY_FACTORS } from '../../../data/nutrition/energy';
import { Icon } from '../../../shared/components/icon/icon';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { DogService } from '../../dogs/dog.service';
import {
  bodyCondition,
  calculateAgeLabel,
  formatWeight,
} from '../../dogs/dog.utils';
import { EnergyService } from '../energy.service';

@Component({
  selector: 'pc-calculator-page',
  imports: [PageHeader, Icon, RouterLink],
  templateUrl: './calculator-page.html',
  styleUrl: './calculator-page.css',
})
export class CalculatorPage {
  private readonly dogService = inject(DogService);
  private readonly energyService = inject(EnergyService);

  readonly dogs = this.dogService.dogs;
  readonly selectedDogId = signal(this.dogs()[0]?.id ?? '');
  readonly effectiveDogId = computed(() => {
    const dogs = this.dogs();
    const current = this.selectedDogId();

    return dogs.some((dog) => dog.id === current)
      ? current
      : (dogs[0]?.id ?? '');
  });
  readonly selectedDog = computed(
    () =>
      this.dogs().find((dog) => dog.id === this.effectiveDogId()) ?? null,
  );

  readonly activities = ACTIVITY_FACTORS;
  readonly activity = signal<ActivityKey>('moderada-baja');
  readonly activityHint = computed(
    () =>
      this.activities.find((option) => option.value === this.activity())
        ?.hint ?? '',
  );

  readonly health = signal<HealthFlags>({
    gestationOrLactation: false,
    diseaseOrTherapeuticDiet: false,
    weightLossPlan: false,
  });
  readonly showGestation = computed(
    () => this.selectedDog()?.sex === 'hembra',
  );
  readonly result = signal<EnergyResult | null>(null);
  readonly editLink = computed<readonly string[]>(() => {
    const dog = this.selectedDog();

    return dog ? ['/perros', dog.id, 'editar'] : ['/perros'];
  });

  readonly bodyCondition = bodyCondition;
  readonly calculateAgeLabel = calculateAgeLabel;
  readonly formatWeight = formatWeight;

  onDogChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.selectedDogId.set(id);

    const dog = this.dogs().find((item) => item.id === id);

    if (dog?.sex !== 'hembra') {
      this.health.update(
        (flags) => ({ ...flags, gestationOrLactation: false }) as HealthFlags,
      );
    }

    this.result.set(null);
  }

  onActivityChange(event: Event): void {
    this.activity.set(
      (event.target as HTMLSelectElement).value as ActivityKey,
    );
    this.result.set(null);
  }

  setFlag(flag: keyof HealthFlags, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.health.update(
      (flags) => ({ ...flags, [flag]: checked }) as HealthFlags,
    );
    this.result.set(null);
  }

  calculate(): void {
    const dog = this.selectedDog();

    if (!dog) {
      this.result.set(null);
      return;
    }

    this.result.set(
      this.energyService.assess(dog, this.activity(), this.health()),
    );
  }

  formatKcal(value: number | null): string {
    if (value === null) {
      return '—';
    }

    return new Intl.NumberFormat('es-ES', {
      maximumFractionDigits: 0,
    }).format(value);
  }

  formatMer(result: EnergyResult): string {
    if (result.merMinKcal === null || result.merMaxKcal === null) {
      return '—';
    }

    if (result.upperBoundOnly) {
      return `≤ ${this.formatKcal(result.merMaxKcal)}`;
    }

    if (result.merMinKcal === result.merMaxKcal) {
      return this.formatKcal(result.merMinKcal);
    }

    return `${this.formatKcal(result.merMinKcal)}–${this.formatKcal(
      result.merMaxKcal,
    )}`;
  }

  formatFactors(result: EnergyResult): string {
    if (result.factorMin === null || result.factorMax === null) {
      return '—';
    }

    return result.factorMin === result.factorMax
      ? String(result.factorMin)
      : `${result.factorMin}–${result.factorMax}`;
  }

  formatAgeReference(result: EnergyResult): string {
    if (
      result.ageReferenceKcalMin === null ||
      result.ageReferenceKcalMax === null
    ) {
      return '—';
    }

    return `${this.formatKcal(
      result.ageReferenceKcalMin,
    )}–${this.formatKcal(result.ageReferenceKcalMax)}`;
  }

  statusLabel(status: EnergyResult['status']): string {
    switch (status) {
      case 'ok':
        return 'Calculado';
      case 'referral':
        return 'Derivación';
      default:
        return 'Faltan datos';
    }
  }
}
