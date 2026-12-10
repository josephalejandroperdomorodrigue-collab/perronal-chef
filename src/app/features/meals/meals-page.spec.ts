import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DogInput } from '../../core/models/dog.model';
import { MealInput } from '../../core/models/meal.model';
import { DogService } from '../dogs/dog.service';
import { MealService } from './meal.service';
import { todayIso } from './meal.utils';
import { MealsPage } from './meals-page';

const LUNA: DogInput = {
  name: 'Luna',
  breed: 'Mestiza',
  sex: 'hembra',
  birthDate: '2020-01-15',
  weightKg: 12.4,
  bcs: 5,
  notes: '',
};

function mealInput(
  dogId: string,
  overrides: Partial<MealInput> = {},
): MealInput {
  return {
    dogId,
    date: todayIso(),
    time: '08:00',
    mealType: 'desayuno',
    foodKind: 'croquetas',
    foodName: 'Pienso de pollo',
    amountGrams: 120,
    kcalPer100g: 350,
    notes: '',
    ...overrides,
  };
}

interface SetupOptions {
  createDog?: boolean;
  query?: Record<string, string>;
}

interface SetupResult {
  fixture: ComponentFixture<MealsPage>;
  dogService: DogService;
  mealService: MealService;
  dogId: string;
}

async function setup(options: SetupOptions = {}): Promise<SetupResult> {
  TestBed.resetTestingModule();

  const snapshot = {
    queryParamMap: convertToParamMap(options.query ?? {}),
  };

  await TestBed.configureTestingModule({
    imports: [MealsPage],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot } },
    ],
  }).compileComponents();

  const auth = TestBed.inject(AuthService);
  await auth.register({
    name: 'Ana',
    email: 'ana@correo.com',
    password: 'secreto123',
  });

  const dogService = TestBed.inject(DogService);
  const mealService = TestBed.inject(MealService);
  const dogId = options.createDog === false ? '' : dogService.create(LUNA).id;
  const fixture = TestBed.createComponent(MealsPage);

  return { fixture, dogService, mealService, dogId };
}

describe('MealsPage', () => {
  afterEach(() => localStorage.clear());

  it('prompts to create a dog before logging meals', async () => {
    const { fixture } = await setup({ createDog: false });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Primero crea un perfil');
    expect(element.querySelector('#meal-dog-filter')).toBeNull();
  });

  it('shows the empty diary when there are no meals', async () => {
    const { fixture } = await setup();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Todavía no hay comidas registradas');
    expect(element.querySelectorAll('.meal-card')).toHaveLength(0);
    expect(element.textContent).toContain('0 de 0 con dato de etiqueta');
  });

  it('renders meals, totals and the label-energy note', async () => {
    const { fixture, mealService, dogId } = await setup();
    mealService.create(mealInput(dogId));
    mealService.create(
      mealInput(dogId, {
        time: '19:00',
        foodName: 'Cena sin etiqueta',
        amountGrams: 80,
        kcalPer100g: null,
      }),
    );

    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.meal-card')).toHaveLength(2);
    expect(element.textContent).toContain('Pienso de pollo');
    expect(element.textContent).toContain('Cena sin etiqueta');
    expect(element.textContent).toContain('200 g');
    expect(element.textContent).toContain('420');
    expect(element.textContent).toContain('1 de 2 con dato de etiqueta');
    expect(element.textContent).toContain('No se estiman valores que no estén en la etiqueta');
  });

  it('filters by dog and can show the full history', async () => {
    const { fixture, dogService, mealService, dogId } = await setup();
    const rocky = dogService.create({ ...LUNA, name: 'Rocky' });

    mealService.create(mealInput(dogId, { foodName: 'Comida de Luna' }));
    mealService.create(
      mealInput(rocky.id, {
        foodName: 'Comida de Rocky',
        date: '2020-01-01',
      }),
    );

    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const dogSelect = element.querySelector<HTMLSelectElement>('#meal-dog-filter');

    expect(fixture.componentInstance.effectiveDogId()).toBe(dogId);
    expect(element.textContent).toContain('Comida de Luna');
    expect(element.textContent).not.toContain('Comida de Rocky');

    dogSelect!.value = rocky.id;
    dogSelect!.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(element.textContent).not.toContain('Comida de Luna');
    expect(element.textContent).toContain('No hay comidas con estos filtros');

    const allDatesButton = element.querySelectorAll<HTMLButtonElement>(
      '.filter-actions button',
    )[1];
    allDatesButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.allDates()).toBe(true);
    expect(element.textContent).toContain('Comida de Rocky');
  });

  it('shows the BARF warning for raw diets', async () => {
    const { fixture, mealService, dogId } = await setup();
    mealService.create(
      mealInput(dogId, {
        foodKind: 'barf',
        foodName: 'Mezcla cruda',
      }),
    );

    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('BARF');
    expect(element.textContent).toContain('riesgos microbiológicos');
  });

  it('asks for confirmation before deleting a meal', async () => {
    const { fixture, mealService, dogId } = await setup();
    mealService.create(mealInput(dogId));

    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.meal-card .pc-btn--danger')?.click();
    fixture.detectChanges();

    expect(element.querySelector('[role="dialog"]')).toBeTruthy();
    expect(mealService.meals()).toHaveLength(1);

    element.querySelector<HTMLButtonElement>('.pc-btn--danger-solid')?.click();
    fixture.detectChanges();

    expect(mealService.meals()).toEqual([]);
    expect(element.textContent).toContain('Todavía no hay comidas registradas');
  });
});
