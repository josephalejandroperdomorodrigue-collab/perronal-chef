import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dog } from '../../core/models/dog.model';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Icon } from '../../shared/components/icon/icon';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { MealService } from '../meals/meal.service';
import { DogService } from './dog.service';
import {
  bodyCondition,
  calculateAgeLabel,
  formatWeight,
  sexLabel,
} from './dog.utils';

@Component({
  selector: 'pc-dogs-page',
  imports: [PageHeader, EmptyState, Icon, RouterLink],
  templateUrl: './dogs-page.html',
  styleUrl: './dogs-page.css',
  host: {
    '(document:keydown.escape)': 'cancelDelete()',
  },
})
export class DogsPage {
  private readonly dogService = inject(DogService);
  private readonly mealService = inject(MealService);

  readonly dogs = this.dogService.dogs;
  readonly pendingDelete = signal<Dog | null>(null);

  readonly ageLabel = calculateAgeLabel;
  readonly bodyCondition = bodyCondition;
  readonly formatWeight = formatWeight;
  readonly sexLabel = sexLabel;

  formatDate(isoDate: string): string {
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${isoDate}T00:00:00`));
  }

  requestDelete(dog: Dog): void {
    this.pendingDelete.set(dog);
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const dog = this.pendingDelete();

    if (!dog) {
      return;
    }

    this.mealService.removeByDog(dog.id);
    this.dogService.remove(dog.id);
    this.pendingDelete.set(null);
  }
}
