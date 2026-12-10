import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth/auth.service';
import { DogInput } from '../../core/models/dog.model';
import { MealInput } from '../../core/models/meal.model';
import { DogService } from '../dogs/dog.service';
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

function mealInput(dogId: string, overrides: Partial<MealInput> = {}): MealInput {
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

describe('MealService', () => {
  let auth: AuthService;
  let dogService: DogService;
  let service: MealService;
  let dogId: string;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    dogService = TestBed.inject(DogService);
    service = TestBed.inject(MealService);

    await auth.register({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
    });

    dogId = dogService.create(LUNA).id;
  });

  afterEach(() => localStorage.clear());

  it('creates a meal linked to the active user and dog', () => {
    const meal = service.create(mealInput(dogId));

    expect(meal.id.length).toBeGreaterThan(0);
    expect(meal.userId).toBe(auth.currentUser()?.id);
    expect(service.meals()).toHaveLength(1);
    expect(service.meals()[0].foodName).toBe('Pienso de pollo');

    const stored = JSON.parse(
      localStorage.getItem('perronalchef:v1:meals') ?? '[]',
    ) as unknown[];
    expect(stored).toHaveLength(1);
  });

  it('counts today meals and sorts the diary by date and time', () => {
    service.create(
      mealInput(dogId, { date: '2020-01-01', time: '09:00', foodName: 'Antigua' }),
    );
    service.create(mealInput(dogId, { time: '08:00', foodName: 'Temprano' }));
    service.create(mealInput(dogId, { time: '19:00', foodName: 'Tarde' }));

    expect(service.countToday()).toBe(2);
    expect(service.meals().map((meal) => meal.foodName)).toEqual([
      'Tarde',
      'Temprano',
      'Antigua',
    ]);
  });

  it('updates a meal while preserving its creation date', () => {
    const meal = service.create(mealInput(dogId));
    const updated = service.update(meal.id, {
      ...mealInput(dogId),
      foodName: 'Pienso de cordero',
      amountGrams: 150,
    });

    expect(updated?.foodName).toBe('Pienso de cordero');
    expect(updated?.amountGrams).toBe(150);
    expect(updated?.createdAt).toBe(meal.createdAt);
    expect(service.getById(meal.id)?.foodName).toBe('Pienso de cordero');
  });

  it('removes one meal or every meal of a deleted dog', () => {
    const first = service.create(mealInput(dogId, { time: '08:00' }));
    service.create(mealInput(dogId, { time: '19:00' }));

    expect(service.remove(first.id)).toBe(true);
    expect(service.meals()).toHaveLength(1);
    expect(service.remove(first.id)).toBe(false);

    expect(service.removeByDog(dogId)).toBe(1);
    expect(service.meals()).toEqual([]);

    const stored = JSON.parse(
      localStorage.getItem('perronalchef:v1:meals') ?? '[]',
    ) as unknown[];
    expect(stored).toEqual([]);
  });

  it('rejects meals for dogs that do not belong to the active user', () => {
    expect(() => service.create(mealInput('otro-perro'))).toThrow(
      'no pertenece a la cuenta activa',
    );
  });

  it('keeps meals separated between users and hides orphan records', async () => {
    const firstUser = auth.currentUser();
    service.create(mealInput(dogId));

    auth.logout();
    await auth.register({
      name: 'Beto',
      email: 'beto@correo.com',
      password: 'secreto123',
    });
    const otherDog = dogService.create({ ...LUNA, name: 'Rocky' });
    service.create(mealInput(otherDog.id, { foodName: 'Comida de Beto' }));

    expect(service.meals()).toHaveLength(1);
    expect(service.meals()[0].foodName).toBe('Comida de Beto');

    auth.logout();
    await auth.login({ email: 'ana@correo.com', password: 'secreto123' });

    expect(service.meals()).toHaveLength(1);
    expect(service.meals()[0].userId).toBe(firstUser?.id);

    dogService.remove(dogId);
    expect(service.meals()).toEqual([]);
  });
});
