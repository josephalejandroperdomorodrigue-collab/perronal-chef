import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  ParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DogInput } from '../../core/models/dog.model';
import { MealInput } from '../../core/models/meal.model';
import { DogService } from '../dogs/dog.service';
import { MealFormPage } from './meal-form-page';
import { MealService } from './meal.service';
import { todayIso } from './meal.utils';

const LUNA: DogInput = {
  name: 'Luna',
  breed: 'Mestiza',
  sex: 'hembra',
  birthDate: '2020-01-15',
  weightKg: 12.4,
  bcs: 5,
  notes: '',
};

function mealInput(dogId: string): MealInput {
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
  };
}

interface SetupOptions {
  id?: string;
  createDog?: boolean;
  seedMeal?: Partial<MealInput>;
  query?: Record<string, string>;
}

interface SetupResult {
  fixture: ComponentFixture<MealFormPage>;
  dogService: DogService;
  mealService: MealService;
  dogId: string;
  mealId: string | null;
}

async function setup(options: SetupOptions = {}): Promise<SetupResult> {
  TestBed.resetTestingModule();

  const snapshot: {
    paramMap: ParamMap;
    queryParamMap: ParamMap;
  } = {
    paramMap: convertToParamMap(options.id ? { id: options.id } : {}),
    queryParamMap: convertToParamMap(options.query ?? {}),
  };

  await TestBed.configureTestingModule({
    imports: [MealFormPage],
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
  const dog = options.createDog === false ? null : dogService.create(LUNA);
  let mealId: string | null = null;

  if (dog && options.seedMeal) {
    const meal = mealService.create({ ...mealInput(dog.id), ...options.seedMeal });
    mealId = meal.id;
    snapshot.paramMap = convertToParamMap({ id: meal.id });
  }

  const fixture = TestBed.createComponent(MealFormPage);

  return {
    fixture,
    dogService,
    mealService,
    dogId: dog?.id ?? '',
    mealId,
  };
}

describe('MealFormPage', () => {
  afterEach(() => localStorage.clear());

  it('prompts to create a dog when there are no profiles', async () => {
    const { fixture } = await setup({ createDog: false });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Primero necesitas un perro');
    expect(element.querySelector('form')).toBeNull();
  });

  it('validates the food name and amount before saving', async () => {
    const { fixture, mealService } = await setup();
    const page = fixture.componentInstance;

    await page.submit();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(page.form.invalid).toBe(true);
    expect(mealService.meals()).toHaveLength(0);
    expect(element.textContent).toContain('Escribe el nombre del alimento.');
    expect(element.textContent).toContain('Indica cuántos gramos serviste.');
  });

  it('creates a meal and returns to the diary with its dog and date', async () => {
    const { fixture, mealService, dogId } = await setup();
    const page = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const date = todayIso();

    page.form.patchValue({
      date,
      time: '08:30',
      mealType: 'desayuno',
      foodKind: 'croquetas',
      foodName: '  Pienso de pollo  ',
      amountGrams: 120,
      kcalPer100g: 350,
      notes: '  Le gustó.  ',
    });

    await page.submit();

    expect(mealService.meals()).toHaveLength(1);
    expect(mealService.meals()[0].foodName).toBe('Pienso de pollo');
    expect(mealService.meals()[0].amountGrams).toBe(120);
    expect(mealService.meals()[0].notes).toBe('Le gustó.');
    expect(navigateSpy).toHaveBeenCalledWith(['/alimentacion'], {
      queryParams: { dog: dogId, date },
    });
  });

  it('previews the energy from grams and label kcal', async () => {
    const { fixture } = await setup();
    const page = fixture.componentInstance;

    page.form.patchValue({ amountGrams: 120, kcalPer100g: 350 });

    expect(page.energyPreview()).toBe(420);
  });

  it('prefills and updates an existing meal', async () => {
    const { fixture, mealService, mealId } = await setup({
      seedMeal: { foodName: 'Pienso de pollo' },
    });
    const page = fixture.componentInstance;
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    expect(page.editing).toBe(true);
    expect(page.form.getRawValue().foodName).toBe('Pienso de pollo');
    expect(page.form.getRawValue().amountGrams).toBe(120);

    page.form.patchValue({
      foodName: 'Pienso de cordero',
      amountGrams: 150,
    });
    await page.submit();

    expect(mealService.getById(mealId ?? '')?.foodName).toBe('Pienso de cordero');
    expect(mealService.getById(mealId ?? '')?.amountGrams).toBe(150);
  });

  it('shows the BARF warning when raw food is selected', async () => {
    const { fixture } = await setup();
    const page = fixture.componentInstance;

    page.form.patchValue({ foodKind: 'barf' });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('riesgos microbiológicos');
    expect(element.textContent).toContain('WSAVA no las recomienda');
  });

  it('shows a not-found state for an unknown meal id', async () => {
    const { fixture } = await setup({ id: 'no-existe' });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.notFound()).toBe(true);
    expect(element.textContent).toContain('No encontramos este registro');
  });

  it('rejects a date in the future', async () => {
    const { fixture } = await setup();
    const page = fixture.componentInstance;

    page.form.patchValue({ date: '2999-01-01' });

    expect(page.form.controls.date.hasError('futureDate')).toBe(true);
  });

  it('uses the date received from the diary query parameters', async () => {
    const { fixture } = await setup({ query: { date: '2020-01-02' } });

    expect(fixture.componentInstance.form.getRawValue().date).toBe('2020-01-02');
  });
});
