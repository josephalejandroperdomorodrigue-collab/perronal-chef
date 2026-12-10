import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meal } from '../../core/models/meal.model';
import {
  FOOD_KIND_OPTIONS,
  foodKindOption,
  mealTypeLabel,
} from '../../data/nutrition/meal-context';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Icon } from '../../shared/components/icon/icon';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DogService } from '../dogs/dog.service';
import { MealService } from './meal.service';
import {
  formatDateLabel,
  formatGrams,
  formatKcal,
  mealEnergyKcal,
  todayIso,
} from './meal.utils';

interface MealGroup {
  date: string;
  label: string;
  meals: Meal[];
}

interface DayTotals {
  count: number;
  grams: number;
  energyKcal: number | null;
  knownEnergyCount: number;
  unknownEnergyCount: number;
}

const ALL_DOGS = 'todos';

@Component({
  selector: 'pc-meals-page',
  imports: [PageHeader, EmptyState, Icon, RouterLink],
  templateUrl: './meals-page.html',
  styleUrl: './meals-page.css',
  host: {
    '(document:keydown.escape)': 'cancelDelete()',
  },
})
export class MealsPage {
  private readonly dogService = inject(DogService);
  private readonly mealService = inject(MealService);
  private readonly route = inject(ActivatedRoute);

  readonly dogs = this.dogService.dogs;
  readonly meals = this.mealService.meals;
  readonly foodKinds = FOOD_KIND_OPTIONS;

  readonly selectedDogId = signal(this.initialDogId());
  readonly dateFilter = signal(this.initialDate());
  readonly allDates = signal(false);
  readonly pendingDelete = signal<Meal | null>(null);

  readonly effectiveDogId = computed(() => {
    const value = this.selectedDogId();

    if (value === ALL_DOGS || this.dogs().some((dog) => dog.id === value)) {
      return value;
    }

    return this.dogs()[0]?.id ?? ALL_DOGS;
  });

  readonly selectedDog = computed(
    () =>
      this.dogs().find((dog) => dog.id === this.effectiveDogId()) ?? null,
  );

  readonly filteredMeals = computed(() => {
    const dogId = this.effectiveDogId();
    const date = this.dateFilter();
    const everyDate = this.allDates();

    return this.meals().filter(
      (meal) =>
        (dogId === ALL_DOGS || meal.dogId === dogId) &&
        (everyDate || meal.date === date),
    );
  });

  readonly groupedMeals = computed<readonly MealGroup[]>(() => {
    const groups = new Map<string, Meal[]>();

    for (const meal of this.filteredMeals()) {
      const group = groups.get(meal.date) ?? [];
      group.push(meal);
      groups.set(meal.date, group);
    }

    return Array.from(groups, ([date, meals]) => ({
      date,
      label: formatDateLabel(date),
      meals,
    }));
  });

  readonly totals = computed<DayTotals>(() => {
    const meals = this.filteredMeals();
    const knownEnergy = meals
      .map(mealEnergyKcal)
      .filter((value): value is number => value !== null);

    return {
      count: meals.length,
      grams: meals.reduce((total, meal) => total + meal.amountGrams, 0),
      energyKcal:
        knownEnergy.length > 0
          ? knownEnergy.reduce((total, value) => total + value, 0)
          : null,
      knownEnergyCount: knownEnergy.length,
      unknownEnergyCount: meals.length - knownEnergy.length,
    };
  });

  readonly filterLabel = computed(() => {
    if (this.allDates()) {
      return 'Todo el historial';
    }

    return formatDateLabel(this.dateFilter());
  });

  readonly newMealQueryParams = computed<Record<string, string>>(() => ({
    ...(this.effectiveDogId() !== ALL_DOGS
      ? { dog: this.effectiveDogId() }
      : {}),
    ...(this.allDates() ? {} : { date: this.dateFilter() }),
  }));

  readonly mealTypeLabel = mealTypeLabel;
  readonly foodKindOption = foodKindOption;
  readonly formatGrams = formatGrams;
  readonly formatKcal = formatKcal;

  energyFor(meal: Meal): number | null {
    return mealEnergyKcal(meal);
  }

  warningFor(meal: Meal): string {
    const option = foodKindOption(meal.foodKind);
    return option.tone === 'warning' ? option.warning : '';
  }

  dogName(dogId: string): string {
    return (
      this.dogs().find((dog) => dog.id === dogId)?.name ?? 'Perro eliminado'
    );
  }

  onDogFilter(event: Event): void {
    this.selectedDogId.set((event.target as HTMLSelectElement).value);
  }

  onDateFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    if (!value) {
      return;
    }

    this.allDates.set(false);
    this.dateFilter.set(value);
  }

  showToday(): void {
    this.allDates.set(false);
    this.dateFilter.set(todayIso());
  }

  toggleAllDates(): void {
    if (this.allDates()) {
      this.allDates.set(false);
      this.dateFilter.set(todayIso());
      return;
    }

    this.allDates.set(true);
  }

  resetFilters(): void {
    this.selectedDogId.set(this.dogs()[0]?.id ?? ALL_DOGS);
    this.dateFilter.set(todayIso());
    this.allDates.set(false);
  }

  editLink(meal: Meal): readonly string[] {
    return ['/alimentacion', meal.id, 'editar'];
  }

  requestDelete(meal: Meal): void {
    this.pendingDelete.set(meal);
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const meal = this.pendingDelete();

    if (!meal) {
      return;
    }

    this.mealService.remove(meal.id);
    this.pendingDelete.set(null);
  }

  private initialDogId(): string {
    const requested = this.route.snapshot.queryParamMap.get('dog');
    const dogs = this.dogs();

    if (requested && dogs.some((dog) => dog.id === requested)) {
      return requested;
    }

    return dogs[0]?.id ?? ALL_DOGS;
  }

  private initialDate(): string {
    const requested = this.route.snapshot.queryParamMap.get('date');

    if (requested && !Number.isNaN(new Date(`${requested}T00:00:00`).getTime())) {
      return requested;
    }

    return todayIso();
  }
}
