import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Icon, IconName } from '../../shared/components/icon/icon';
import { DogService } from '../dogs/dog.service';
import { bodyCondition, formatWeight } from '../dogs/dog.utils';
import { MealService } from '../meals/meal.service';
import {
  formatDateLabel,
  formatGrams,
  formatKcal,
  mealEnergyKcal,
  todayIso,
} from '../meals/meal.utils';
import { mealTypeLabel } from '../../data/nutrition/meal-context';

interface Stat {
  label: string;
  value: string;
  hint: string;
  icon: IconName;
}

interface QuickAction {
  label: string;
  description: string;
  path: string;
  icon: IconName;
}

@Component({
  selector: 'pc-dashboard',
  imports: [RouterLink, EmptyState, Icon],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly dogService = inject(DogService);
  private readonly mealService = inject(MealService);

  readonly dogs = this.dogService.dogs;
  readonly dogCount = this.dogService.count;
  readonly latestDog = this.dogService.latestDog;
  readonly todayMealCount = this.mealService.countToday;
  readonly recentMeals = computed(() =>
    this.mealService.recent().map((meal) => ({
      meal,
      dogName: this.dogService.getById(meal.dogId)?.name ?? 'Perro',
      energyKcal: mealEnergyKcal(meal),
    })),
  );
  readonly todayMeals = computed(() =>
    this.mealService
      .meals()
      .filter((meal) => meal.date === todayIso())
      .map((meal) => ({
        meal,
        dogName: this.dogService.getById(meal.dogId)?.name ?? 'Perro',
      })),
  );
  readonly bodyCondition = bodyCondition;
  readonly formatWeight = formatWeight;
  readonly formatDateLabel = formatDateLabel;
  readonly formatGrams = formatGrams;
  readonly formatKcal = formatKcal;
  readonly mealTypeLabel = mealTypeLabel;

  readonly firstName = computed(() => {
    const name = this.auth.currentUser()?.name?.trim();

    if (!name) {
      return 'bienvenido';
    }

    return name.split(/\s+/)[0] ?? name;
  });

  readonly today = new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  readonly stats = computed<readonly Stat[]>(() => {
    const count = this.dogCount();
    const latest = this.latestDog();

    return [
      {
        label: 'Perros registrados',
        value: String(count),
        hint: count === 0 ? 'Crea el primer perfil' : 'Perfiles en este navegador',
        icon: 'paw',
      },
      {
        label: 'Comidas registradas hoy',
        value: String(this.todayMealCount()),
        hint:
          this.todayMealCount() === 0
            ? 'Sin registros todavía'
            : 'En el diario de hoy',
        icon: 'bowl',
      },
      {
        label: 'Último peso',
        value: latest ? formatWeight(latest.weightKg) : '—',
        hint: latest ? latest.name : 'Aún sin seguimiento',
        icon: 'scale',
      },
      {
        label: 'Estimación energética',
        value: '—',
        hint: count === 0 ? 'Falta un perfil' : 'Calcula RER y MER',
        icon: 'calculator',
      },
    ];
  });

  readonly quickActions: readonly QuickAction[] = [
    {
      label: 'Registrar un perro',
      description: 'Crea su perfil y sus datos base',
      path: '/perros',
      icon: 'paw',
    },
    {
      label: 'Calcular nutrición',
      description: 'RER, MER y valores de referencia',
      path: '/nutricion',
      icon: 'calculator',
    },
    {
      label: 'Registrar una comida',
      description: 'Croquetas, comida cocida o BARF',
      path: '/alimentacion',
      icon: 'bowl',
    },
    {
      label: 'Planificar la semana',
      description: 'Organiza horarios y porciones',
      path: '/planificador',
      icon: 'calendar',
    },
  ];
}
