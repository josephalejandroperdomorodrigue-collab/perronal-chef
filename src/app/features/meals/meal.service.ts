import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Meal, MealInput } from '../../core/models/meal.model';
import { STORAGE_KEYS, StorageService } from '../../core/storage/storage.service';
import { DogService } from '../dogs/dog.service';
import { todayIso } from './meal.utils';

/**
 * Registro de comidas en localStorage.
 *
 * Cada comida pertenece a un usuario y a uno de sus perros. La signal
 * `meals` filtra por la sesión activa y oculta registros huérfanos si un
 * perro ya no existe.
 */
@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly storage = inject(StorageService);
  private readonly auth = inject(AuthService);
  private readonly dogService = inject(DogService);

  private readonly allMeals = signal<Meal[]>(
    this.storage.read<Meal[]>(STORAGE_KEYS.meals) ?? [],
  );

  readonly meals = computed(() => {
    const userId = this.auth.currentUser()?.id;

    if (!userId) {
      return [];
    }

    const dogIds = new Set(this.dogService.dogs().map((dog) => dog.id));

    return this.allMeals()
      .filter((meal) => meal.userId === userId && dogIds.has(meal.dogId))
      .sort(compareMeals);
  });

  readonly countToday = computed(() => {
    const today = todayIso();
    return this.meals().filter((meal) => meal.date === today).length;
  });

  readonly recent = computed(() => this.meals().slice(0, 3));

  getById(id: string): Meal | null {
    return this.meals().find((meal) => meal.id === id) ?? null;
  }

  create(input: MealInput): Meal {
    const userId = this.auth.currentUser()?.id;

    if (!userId) {
      throw new Error('Se necesita una sesión activa para registrar una comida.');
    }

    if (!this.dogService.getById(input.dogId)) {
      throw new Error('El perro seleccionado no pertenece a la cuenta activa.');
    }

    const now = this.nextTimestamp();
    const meal: Meal = {
      ...input,
      id: this.createId(),
      userId,
      createdAt: now,
      updatedAt: now,
    };

    this.persist([...this.allMeals(), meal]);
    return meal;
  }

  update(id: string, input: MealInput): Meal | null {
    const userId = this.auth.currentUser()?.id;
    const existing = this.allMeals().find(
      (meal) => meal.id === id && meal.userId === userId,
    );

    if (!existing || !this.dogService.getById(input.dogId)) {
      return null;
    }

    const updated: Meal = {
      ...existing,
      ...input,
      updatedAt: this.nextTimestamp(),
    };

    this.persist(
      this.allMeals().map((meal) => (meal.id === id ? updated : meal)),
    );

    return updated;
  }

  remove(id: string): boolean {
    const userId = this.auth.currentUser()?.id;
    const before = this.allMeals();
    const after = before.filter(
      (meal) => !(meal.id === id && meal.userId === userId),
    );

    if (after.length === before.length) {
      return false;
    }

    this.persist(after);
    return true;
  }

  /** Elimina las comidas de un perro cuando se borra su perfil. */
  removeByDog(dogId: string): number {
    const userId = this.auth.currentUser()?.id;

    if (!userId) {
      return 0;
    }

    const before = this.allMeals();
    const after = before.filter(
      (meal) => !(meal.userId === userId && meal.dogId === dogId),
    );

    if (after.length === before.length) {
      return 0;
    }

    this.persist(after);
    return before.length - after.length;
  }

  private persist(meals: Meal[]): void {
    this.allMeals.set(meals);
    this.storage.write(STORAGE_KEYS.meals, meals);
  }

  /**
   * Genera una marca ISO mayor que cualquier otra guardada. Evita empates
   * cuando se registran varias comidas en el mismo milisegundo.
   */
  private nextTimestamp(): string {
    const now = Date.now();
    const latest = this.allMeals().reduce((max, meal) => {
      const updated = Date.parse(meal.updatedAt) || 0;
      const created = Date.parse(meal.createdAt) || 0;
      return Math.max(max, updated, created);
    }, 0);

    return new Date(Math.max(now, latest + 1)).toISOString();
  }

  private createId(): string {
    return (
      globalThis.crypto?.randomUUID?.() ??
      `meal-${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
  }
}

/** Orden del diario: fecha y hora más recientes primero. */
function compareMeals(a: Meal, b: Meal): number {
  return (
    b.date.localeCompare(a.date) ||
    b.time.localeCompare(a.time) ||
    b.createdAt.localeCompare(a.createdAt)
  );
}
