import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth/auth.service';
import { DogInput } from '../../core/models/dog.model';
import { DogService } from './dog.service';

const LUNA: DogInput = {
  name: 'Luna',
  breed: 'Mestiza',
  sex: 'hembra',
  birthDate: '2020-01-15',
  weightKg: 12.4,
  bcs: 5,
  notes: 'Sin alergias conocidas.',
};

describe('DogService', () => {
  let auth: AuthService;
  let service: DogService;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    service = TestBed.inject(DogService);
    await auth.register({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
    });
  });

  afterEach(() => localStorage.clear());

  it('starts with no dogs', () => {
    expect(service.dogs()).toEqual([]);
    expect(service.count()).toBe(0);
    expect(service.latestDog()).toBeNull();
  });

  it('creates a dog linked to the active user and persists it', () => {
    const dog = service.create(LUNA);

    expect(dog.id.length).toBeGreaterThan(0);
    expect(dog.userId).toBe(auth.currentUser()?.id);
    expect(service.dogs()).toHaveLength(1);
    expect(service.count()).toBe(1);
    expect(service.latestDog()?.name).toBe('Luna');

    const stored = JSON.parse(
      localStorage.getItem('perronalchef:v1:dogs') ?? '[]',
    ) as unknown[];
    expect(stored).toHaveLength(1);
  });

  it('updates a dog while preserving its creation date', () => {
    const dog = service.create(LUNA);
    const updated = service.update(dog.id, { ...LUNA, name: 'Luna Azul', weightKg: 13 });

    expect(updated?.name).toBe('Luna Azul');
    expect(updated?.weightKg).toBe(13);
    expect(updated?.createdAt).toBe(dog.createdAt);
    expect(service.getById(dog.id)?.name).toBe('Luna Azul');
  });

  it('removes a dog by id', () => {
    const dog = service.create(LUNA);

    expect(service.remove(dog.id)).toBe(true);
    expect(service.dogs()).toEqual([]);
    expect(service.remove(dog.id)).toBe(false);
  });

  it('keeps dogs separated between users', async () => {
    const firstUser = auth.currentUser();
    service.create(LUNA);

    auth.logout();
    await auth.register({
      name: 'Beto',
      email: 'beto@correo.com',
      password: 'secreto123',
    });

    expect(service.dogs()).toEqual([]);

    auth.logout();
    await auth.login({ email: 'ana@correo.com', password: 'secreto123' });

    expect(service.dogs()).toHaveLength(1);
    expect(service.dogs()[0].userId).toBe(firstUser?.id);
  });

  it('does not update or delete a dog from another user', async () => {
    const dog = service.create(LUNA);

    auth.logout();
    await auth.register({
      name: 'Beto',
      email: 'beto@correo.com',
      password: 'secreto123',
    });

    expect(service.update(dog.id, { ...LUNA, name: 'Robado' })).toBeNull();
    expect(service.remove(dog.id)).toBe(false);
  });

  it('returns the most recently updated dog', () => {
    const first = service.create(LUNA);
    service.create({ ...LUNA, name: 'Rocky', breed: 'Labrador' });

    service.update(first.id, { ...LUNA, name: 'Luna actualizada' });

    expect(service.latestDog()?.name).toBe('Luna actualizada');
  });
});
