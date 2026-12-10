import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DogService } from '../dogs/dog.service';
import { MealService } from '../meals/meal.service';
import { todayIso } from '../meals/meal.utils';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('renders the welcome message and the empty state', async () => {
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Hola');
    expect(element.textContent).toContain('Todavía no hay perros');
  });

  it('shows the four summary cards', async () => {
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.stat')).toHaveLength(4);
  });

  it('reflects a registered dog in the stats and profile list', async () => {
    const auth = TestBed.inject(AuthService);
    const dogService = TestBed.inject(DogService);

    await auth.register({
      name: 'Ana María',
      email: 'ana@correo.com',
      password: 'secreto123',
    });

    dogService.create({
      name: 'Luna',
      breed: 'Mestiza',
      sex: 'hembra',
      birthDate: '2020-01-15',
      weightKg: 12.4,
      bcs: 5,
      notes: '',
    });

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const values = Array.from(element.querySelectorAll('.stat__value')).map((node) =>
      node.textContent?.trim(),
    );

    expect(element.querySelector('h1')?.textContent).toContain('Ana');
    expect(values[0]).toBe('1');
    expect(values[2]).toBe('12,4 kg');
    expect(element.textContent).toContain('Luna');
  });

  it('shows meals registered today and the latest activity', async () => {
    const auth = TestBed.inject(AuthService);
    const dogService = TestBed.inject(DogService);
    const mealService = TestBed.inject(MealService);

    await auth.register({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
    });

    const dog = dogService.create({
      name: 'Luna',
      breed: 'Mestiza',
      sex: 'hembra',
      birthDate: '2020-01-15',
      weightKg: 12.4,
      bcs: 5,
      notes: '',
    });

    mealService.create({
      dogId: dog.id,
      date: todayIso(),
      time: '08:30',
      mealType: 'desayuno',
      foodKind: 'croquetas',
      foodName: 'Pienso de pollo',
      amountGrams: 120,
      kcalPer100g: 350,
      notes: '',
    });

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    mealService.create({
      dogId: dog.id,
      date: todayIso(yesterday),
      time: '18:30',
      mealType: 'cena',
      foodKind: 'croquetas',
      foodName: 'Cena anterior',
      amountGrams: 100,
      kcalPer100g: null,
      notes: '',
    });

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const values = Array.from(element.querySelectorAll('.stat__value')).map((node) =>
      node.textContent?.trim(),
    );

    expect(values[1]).toBe('1');
    expect(element.querySelectorAll('.recent-item')).toHaveLength(2);
    expect(element.querySelectorAll('.daily__list li')).toHaveLength(1);
    expect(element.querySelector('.daily__list')?.textContent).not.toContain('Cena anterior');
    expect(element.textContent).toContain('Pienso de pollo');
    expect(element.textContent).toContain('420 kcal');
  });
});
