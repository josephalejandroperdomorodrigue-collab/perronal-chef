import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FoodKind, MealInput, MealType } from '../../core/models/meal.model';
import {
  FOOD_KIND_OPTIONS,
  MEAL_TYPE_OPTIONS,
  foodKindOption,
} from '../../data/nutrition/meal-context';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Icon } from '../../shared/components/icon/icon';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DogService } from '../dogs/dog.service';
import { MealService } from './meal.service';
import {
  currentTime,
  formatKcal,
  inferMealType,
  todayIso,
} from './meal.utils';

/** Rechaza fechas posteriores a hoy. */
function notFutureDate(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;

  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return { invalidDate: true };
  }

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  return date > today ? { futureDate: true } : null;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

@Component({
  selector: 'pc-meal-form-page',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, EmptyState, Icon],
  templateUrl: './meal-form-page.html',
  styleUrl: './meal-form-page.css',
})
export class MealFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly mealService = inject(MealService);
  private readonly dogService = inject(DogService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly dogs = this.dogService.dogs;
  readonly mealId = this.route.snapshot.paramMap.get('id');
  readonly editing = this.mealId !== null;
  readonly existing = this.mealId
    ? this.mealService.getById(this.mealId)
    : null;
  readonly notFound = signal(this.editing && this.existing === null);
  readonly saving = signal(false);

  readonly today = todayIso();
  readonly mealTypes = MEAL_TYPE_OPTIONS;
  readonly foodKinds = FOOD_KIND_OPTIONS;
  readonly foodKindOption = foodKindOption;
  readonly formatKcal = formatKcal;

  readonly form = this.formBuilder.group({
    dogId: this.formBuilder.nonNullable.control(this.initialDogId(), [
      Validators.required,
    ]),
    date: this.formBuilder.nonNullable.control(this.initialDate(), [
      Validators.required,
      notFutureDate,
    ]),
    time: this.formBuilder.nonNullable.control(currentTime(), [
      Validators.required,
      Validators.pattern(TIME_PATTERN),
    ]),
    mealType: this.formBuilder.nonNullable.control<MealType>(
      inferMealType(),
      [Validators.required],
    ),
    foodKind: this.formBuilder.nonNullable.control<FoodKind>('croquetas', [
      Validators.required,
    ]),
    foodName: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
    ]),
    amountGrams: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(5000),
    ]),
    kcalPer100g: this.formBuilder.control<number | null>(null, [
      Validators.min(1),
      Validators.max(1000),
    ]),
    notes: this.formBuilder.nonNullable.control('', [
      Validators.maxLength(300),
    ]),
  });

  constructor() {
    if (this.existing) {
      this.form.patchValue({
        dogId: this.existing.dogId,
        date: this.existing.date,
        time: this.existing.time,
        mealType: this.existing.mealType,
        foodKind: this.existing.foodKind,
        foodName: this.existing.foodName,
        amountGrams: this.existing.amountGrams,
        kcalPer100g: this.existing.kcalPer100g,
        notes: this.existing.notes,
      });
    }
  }

  get foodName() {
    return this.form.controls.foodName;
  }

  get amountGrams() {
    return this.form.controls.amountGrams;
  }

  get kcalPer100g() {
    return this.form.controls.kcalPer100g;
  }

  get notes() {
    return this.form.controls.notes;
  }

  foodKind(): FoodKind {
    return this.form.controls.foodKind.value;
  }

  foodKindHint(): string {
    return foodKindOption(this.foodKind()).hint;
  }

  foodKindWarning(): string {
    return foodKindOption(this.foodKind()).warning;
  }

  /** Energía de la porción usando solo el dato de la etiqueta. */
  energyPreview(): number | null {
    const grams = this.form.controls.amountGrams.value;
    const kcalPer100g = this.form.controls.kcalPer100g.value;

    if (
      grams === null ||
      kcalPer100g === null ||
      !Number.isFinite(grams) ||
      !Number.isFinite(kcalPer100g) ||
      grams < 0 ||
      kcalPer100g < 0
    ) {
      return null;
    }

    return Math.round((grams / 100) * kcalPer100g);
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.dogs().length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const input: MealInput = {
      dogId: value.dogId,
      date: value.date,
      time: value.time,
      mealType: value.mealType,
      foodKind: value.foodKind,
      foodName: value.foodName.trim(),
      amountGrams: Number(value.amountGrams),
      kcalPer100g:
        value.kcalPer100g === null ? null : Number(value.kcalPer100g),
      notes: value.notes.trim(),
    };

    this.saving.set(true);

    try {
      if (this.mealId) {
        const updated = this.mealService.update(this.mealId, input);

        if (!updated) {
          this.notFound.set(true);
          return;
        }
      } else {
        this.mealService.create(input);
      }

      await this.router.navigate(['/alimentacion'], {
        queryParams: { dog: input.dogId, date: input.date },
      });
    } finally {
      this.saving.set(false);
    }
  }

  private initialDogId(): string {
    const requested = this.route.snapshot.queryParamMap.get('dog');
    const dogs = this.dogs();

    return dogs.find((dog) => dog.id === requested)?.id ?? dogs[0]?.id ?? '';
  }

  private initialDate(): string {
    const requested = this.route.snapshot.queryParamMap.get('date');
    const today = todayIso();

    if (
      requested &&
      requested <= today &&
      !Number.isNaN(new Date(`${requested}T00:00:00`).getTime())
    ) {
      return requested;
    }

    return today;
  }
}
