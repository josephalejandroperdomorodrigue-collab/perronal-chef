import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MealService } from '../meals/meal.service';
import { todayIso } from '../meals/meal.utils';
import { DogService } from './dog.service';
import { DogsPage } from './dogs-page';

describe('DogsPage', () => {
  let auth: AuthService;
  let dogService: DogService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DogsPage],
      providers: [provideRouter([])],
    }).compileComponents();

    auth = TestBed.inject(AuthService);
    dogService = TestBed.inject(DogService);

    await auth.register({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
    });
  });

  afterEach(() => localStorage.clear());

  it('shows the empty state when there are no dogs', () => {
    const fixture = TestBed.createComponent(DogsPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Todavía no hay perros');
    expect(element.querySelectorAll('.dog-card')).toHaveLength(0);
  });

  it('renders a card with the dog data', () => {
    dogService.create({
      name: 'Luna',
      breed: 'Mestiza',
      sex: 'hembra',
      birthDate: '2020-01-15',
      weightKg: 12.4,
      bcs: 5,
      notes: 'Sin alergias.',
    });

    const fixture = TestBed.createComponent(DogsPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.dog-card')).toHaveLength(1);
    expect(element.textContent).toContain('Luna');
    expect(element.textContent).toContain('12,4 kg');
    expect(element.textContent).toContain('Ideal');
  });

  it('asks for confirmation before deleting a dog and its meals', () => {
    const dog = dogService.create({
      name: 'Luna',
      breed: 'Mestiza',
      sex: 'hembra',
      birthDate: '2020-01-15',
      weightKg: 12.4,
      bcs: 5,
      notes: '',
    });
    const mealService = TestBed.inject(MealService);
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

    const fixture = TestBed.createComponent(DogsPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.pc-btn--danger')?.click();
    fixture.detectChanges();

    expect(element.querySelector('[role="dialog"]')).toBeTruthy();
    expect(dogService.dogs()).toHaveLength(1);
    expect(mealService.meals()).toHaveLength(1);

    element.querySelector<HTMLButtonElement>('.pc-btn--danger-solid')?.click();
    fixture.detectChanges();

    expect(dogService.dogs()).toHaveLength(0);
    expect(mealService.meals()).toHaveLength(0);
    expect(
      JSON.parse(localStorage.getItem('perronalchef:v1:meals') ?? '[]') as unknown[],
    ).toHaveLength(0);
    expect(element.textContent).toContain('Todavía no hay perros');
  });
});
