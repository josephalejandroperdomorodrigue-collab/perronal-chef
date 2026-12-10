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
import { DogFormPage } from './dog-form-page';
import { DogService } from './dog.service';

const LUNA: DogInput = {
  name: 'Luna',
  breed: 'Mestiza',
  sex: 'hembra',
  birthDate: '2020-01-15',
  weightKg: 12.4,
  bcs: 5,
  notes: 'Sin alergias.',
};

interface SetupOptions {
  id?: string;
  seed?: DogInput;
}

interface SetupResult {
  fixture: ComponentFixture<DogFormPage>;
  auth: AuthService;
  dogService: DogService;
  dogId: string | null;
}

async function setup(options: SetupOptions = {}): Promise<SetupResult> {
  TestBed.resetTestingModule();

  const snapshot: { paramMap: ParamMap } = {
    paramMap: convertToParamMap(options.id ? { id: options.id } : {}),
  };

  await TestBed.configureTestingModule({
    imports: [DogFormPage],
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
  const seededDog = options.seed ? dogService.create(options.seed) : null;

  if (seededDog) {
    snapshot.paramMap = convertToParamMap({ id: seededDog.id });
  }

  const fixture = TestBed.createComponent(DogFormPage);

  return { fixture, auth, dogService, dogId: seededDog?.id ?? null };
}

describe('DogFormPage', () => {
  afterEach(() => localStorage.clear());

  it('validates required fields before saving', async () => {
    const { fixture, dogService } = await setup();
    const page = fixture.componentInstance;

    await page.submit();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(page.form.invalid).toBe(true);
    expect(dogService.dogs()).toHaveLength(0);
    expect(element.textContent).toContain('El nombre es obligatorio.');
    expect(element.textContent).toContain('La fecha es obligatoria.');
  });

  it('creates a dog and navigates back to the list', async () => {
    const { fixture, dogService } = await setup();
    const page = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    page.form.setValue({
      name: '  Luna  ',
      breed: ' Mestiza ',
      sex: 'hembra',
      birthDate: '2020-01-15',
      weightKg: 12.4,
      bcs: 5,
      notes: '  Sin alergias.  ',
    });

    await page.submit();

    expect(dogService.dogs()).toHaveLength(1);
    expect(dogService.dogs()[0].name).toBe('Luna');
    expect(dogService.dogs()[0].notes).toBe('Sin alergias.');
    expect(navigateSpy).toHaveBeenCalledWith('/perros');
  });

  it('prefills the form when editing an existing dog', async () => {
    const { fixture, dogService, dogId } = await setup({ seed: LUNA });
    const page = fixture.componentInstance;

    expect(page.editing).toBe(true);
    expect(page.form.getRawValue().name).toBe('Luna');
    expect(page.form.getRawValue().weightKg).toBe(12.4);

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    page.form.patchValue({ name: 'Luna Azul', weightKg: 13 });
    await page.submit();

    expect(dogService.getById(dogId ?? '')?.name).toBe('Luna Azul');
    expect(dogService.getById(dogId ?? '')?.weightKg).toBe(13);
  });

  it('shows a not-found state for an unknown id', async () => {
    const { fixture } = await setup({ id: 'no-existe' });
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.notFound()).toBe(true);
    expect(element.textContent).toContain('No encontramos este perro');
  });

  it('rejects a birth date in the future', async () => {
    const { fixture } = await setup();
    const page = fixture.componentInstance;

    page.form.patchValue({
      name: 'Luna',
      sex: 'hembra',
      birthDate: '2999-01-01',
      weightKg: 12.4,
    });

    expect(page.form.controls.birthDate.hasError('futureDate')).toBe(true);
  });
});
