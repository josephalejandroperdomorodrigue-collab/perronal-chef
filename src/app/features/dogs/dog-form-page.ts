import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DogInput, DogSex } from '../../core/models/dog.model';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Icon } from '../../shared/components/icon/icon';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DogService } from './dog.service';
import { BCS_OPTIONS, bodyCondition } from './dog.utils';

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

@Component({
  selector: 'pc-dog-form-page',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, EmptyState, Icon],
  templateUrl: './dog-form-page.html',
  styleUrl: './dog-form-page.css',
})
export class DogFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dogService = inject(DogService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly dogId = this.route.snapshot.paramMap.get('id');
  readonly editing = this.dogId !== null;
  readonly existing = this.dogId ? this.dogService.getById(this.dogId) : null;
  readonly notFound = signal(this.editing && this.existing === null);
  readonly saving = signal(false);

  readonly today = new Date().toISOString().slice(0, 10);
  readonly bcsOptions = BCS_OPTIONS;

  readonly form = this.formBuilder.group({
    name: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(40),
    ]),
    breed: this.formBuilder.nonNullable.control('', [Validators.maxLength(40)]),
    sex: this.formBuilder.nonNullable.control<DogSex | ''>('', [Validators.required]),
    birthDate: this.formBuilder.nonNullable.control('', [
      Validators.required,
      notFutureDate,
    ]),
    weightKg: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(0.5),
      Validators.max(90),
    ]),
    bcs: this.formBuilder.nonNullable.control(5, [
      Validators.required,
      Validators.min(1),
      Validators.max(9),
    ]),
    notes: this.formBuilder.nonNullable.control('', [Validators.maxLength(300)]),
  });

  constructor() {
    if (this.existing) {
      this.form.patchValue({
        name: this.existing.name,
        breed: this.existing.breed,
        sex: this.existing.sex,
        birthDate: this.existing.birthDate,
        weightKg: this.existing.weightKg,
        bcs: this.existing.bcs,
        notes: this.existing.notes,
      });
    }
  }

  get name() {
    return this.form.controls.name;
  }

  get birthDate() {
    return this.form.controls.birthDate;
  }

  get weightKg() {
    return this.form.controls.weightKg;
  }

  get notes() {
    return this.form.controls.notes;
  }

  bcsHint(): string {
    return bodyCondition(this.form.controls.bcs.value).label;
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const input: DogInput = {
      name: value.name.trim(),
      breed: value.breed.trim(),
      sex: value.sex as DogSex,
      birthDate: value.birthDate,
      weightKg: Number(value.weightKg),
      bcs: Number(value.bcs),
      notes: value.notes.trim(),
    };

    this.saving.set(true);

    try {
      if (this.dogId) {
        const updated = this.dogService.update(this.dogId, input);

        if (!updated) {
          this.notFound.set(true);
          return;
        }
      } else {
        this.dogService.create(input);
      }

      await this.router.navigateByUrl('/perros');
    } finally {
      this.saving.set(false);
    }
  }
}
