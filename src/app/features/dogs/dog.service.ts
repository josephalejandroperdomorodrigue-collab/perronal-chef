import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Dog, DogInput } from '../../core/models/dog.model';
import { STORAGE_KEYS, StorageService } from '../../core/storage/storage.service';

/**
 * CRUD de perros en localStorage.
 *
 * Todos los perros viven en una sola lista, pero cada uno guarda su `userId`.
 * La signal `dogs` filtra automáticamente por el usuario con sesión activa,
 * así la interfaz nunca muestra perros de otra cuenta.
 */
@Injectable({ providedIn: 'root' })
export class DogService {
  private readonly storage = inject(StorageService);
  private readonly auth = inject(AuthService);

  private readonly allDogs = signal<Dog[]>(
    this.storage.read<Dog[]>(STORAGE_KEYS.dogs) ?? [],
  );

  readonly dogs = computed(() => {
    const userId = this.auth.currentUser()?.id;

    if (!userId) {
      return [];
    }

    return this.allDogs()
      .filter((dog) => dog.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  readonly count = computed(() => this.dogs().length);

  /** Perro actualizado más recientemente; se usa en el panel. */
  readonly latestDog = computed<Dog | null>(() => {
    const dogs = this.dogs();

    if (dogs.length === 0) {
      return null;
    }

    return dogs.reduce((latest, dog) =>
      dog.updatedAt > latest.updatedAt ? dog : latest,
    );
  });

  getById(id: string): Dog | null {
    return this.dogs().find((dog) => dog.id === id) ?? null;
  }

  create(input: DogInput): Dog {
    const userId = this.auth.currentUser()?.id;

    if (!userId) {
      throw new Error('Se necesita una sesión activa para crear un perro.');
    }

    const now = this.nextTimestamp();
    const dog: Dog = {
      ...input,
      id: this.createId(),
      userId,
      createdAt: now,
      updatedAt: now,
    };

    this.persist([...this.allDogs(), dog]);
    return dog;
  }

  update(id: string, input: DogInput): Dog | null {
    const userId = this.auth.currentUser()?.id;
    const existing = this.allDogs().find(
      (dog) => dog.id === id && dog.userId === userId,
    );

    if (!existing) {
      return null;
    }

    const updated: Dog = {
      ...existing,
      ...input,
      updatedAt: this.nextTimestamp(),
    };

    this.persist(
      this.allDogs().map((dog) => (dog.id === id ? updated : dog)),
    );

    return updated;
  }

  remove(id: string): boolean {
    const userId = this.auth.currentUser()?.id;
    const before = this.allDogs();
    const after = before.filter(
      (dog) => !(dog.id === id && dog.userId === userId),
    );

    if (after.length === before.length) {
      return false;
    }

    this.persist(after);
    return true;
  }

  private persist(dogs: Dog[]): void {
    this.allDogs.set(dogs);
    this.storage.write(STORAGE_KEYS.dogs, dogs);
  }

  /**
   * Genera una marca ISO estrictamente mayor que cualquier otra guardada.
   * Evita empates cuando se crean o editan varios perros en el mismo milisegundo.
   */
  private nextTimestamp(): string {
    const now = Date.now();
    const latest = this.allDogs().reduce((max, dog) => {
      const updated = Date.parse(dog.updatedAt) || 0;
      const created = Date.parse(dog.createdAt) || 0;
      return Math.max(max, updated, created);
    }, 0);

    return new Date(Math.max(now, latest + 1)).toISOString();
  }

  private createId(): string {
    return (
      globalThis.crypto?.randomUUID?.() ??
      `dog-${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
  }
}
