import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.LoginPage),
    canActivate: [guestGuard],
    title: 'Iniciar sesión · Perronal Chef',
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.RegisterPage),
    canActivate: [guestGuard],
    title: 'Crear cuenta · Perronal Chef',
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/components/app-shell/app-shell').then((m) => m.AppShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Panel · Perronal Chef',
      },
      {
        path: 'perros',
        loadComponent: () => import('./features/dogs/dogs-page').then((m) => m.DogsPage),
        title: 'Mis perros · Perronal Chef',
      },
      {
        path: 'perros/nuevo',
        loadComponent: () =>
          import('./features/dogs/dog-form-page').then((m) => m.DogFormPage),
        title: 'Nuevo perro · Perronal Chef',
      },
      {
        path: 'perros/:id/editar',
        loadComponent: () =>
          import('./features/dogs/dog-form-page').then((m) => m.DogFormPage),
        title: 'Editar perro · Perronal Chef',
      },
      {
        path: 'nutricion',
        loadComponent: () =>
          import('./features/nutrition/calculator/calculator-page').then(
            (m) => m.CalculatorPage,
          ),
        title: 'Nutrición · Perronal Chef',
      },
      {
        path: 'alimentacion',
        loadComponent: () => import('./features/meals/meals-page').then((m) => m.MealsPage),
        title: 'Alimentación · Perronal Chef',
      },
      {
        path: 'alimentacion/nueva',
        loadComponent: () =>
          import('./features/meals/meal-form-page').then((m) => m.MealFormPage),
        title: 'Registrar comida · Perronal Chef',
      },
      {
        path: 'alimentacion/:id/editar',
        loadComponent: () =>
          import('./features/meals/meal-form-page').then((m) => m.MealFormPage),
        title: 'Editar comida · Perronal Chef',
      },
      {
        path: 'planificador',
        loadComponent: () =>
          import('./features/planner/planner-page').then((m) => m.PlannerPage),
        title: 'Planificador · Perronal Chef',
      },
      {
        path: 'seguimiento',
        loadComponent: () =>
          import('./features/tracking/tracking-page').then((m) => m.TrackingPage),
        title: 'Seguimiento · Perronal Chef',
      },
      {
        path: 'fuentes',
        loadComponent: () =>
          import('./features/nutrition/sources/sources').then((m) => m.SourcesPage),
        title: 'Fuentes · Perronal Chef',
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];
