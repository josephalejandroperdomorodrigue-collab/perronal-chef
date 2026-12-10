import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DogInput } from '../../../core/models/dog.model';
import { DogService } from '../../dogs/dog.service';
import { CalculatorPage } from './calculator-page';

function dateYearsAgo(years: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date.toISOString().slice(0, 10);
}

function dogInput(overrides: Partial<DogInput> = {}): DogInput {
  return {
    name: 'Luna',
    breed: 'Mestiza',
    sex: 'hembra',
    birthDate: dateYearsAgo(5),
    weightKg: 12.4,
    bcs: 5,
    notes: '',
    ...overrides,
  };
}

describe('CalculatorPage', () => {
  let auth: AuthService;
  let dogService: DogService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CalculatorPage],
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

  it('prompts to create a dog when there are no profiles', () => {
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector<HTMLButtonElement>(
      '.calc__action button',
    );

    expect(element.textContent).toContain('Primero necesitas un perfil');
    expect(element.querySelector('#calc-dog')).toBeNull();
    expect(button?.disabled).toBe(true);
  });

  it('shows the selected dog data and the default activity', () => {
    const dog = dogService.create(dogInput());
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const select = element.querySelector<HTMLSelectElement>('#calc-dog');

    expect(fixture.componentInstance.effectiveDogId()).toBe(dog.id);
    expect(select?.value).toBe(dog.id);
    expect(element.textContent).toContain('Luna');
    expect(element.textContent).toContain('12,4 kg');
    expect(fixture.componentInstance.activity()).toBe('moderada-baja');
    expect(element.textContent).toContain('Paseos regulares y juego suave');
  });

  it('updates the activity hint when the level changes', () => {
    dogService.create(dogInput());
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const select = element.querySelector<HTMLSelectElement>('#calc-activity');

    select!.value = 'alta';
    select!.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.activity()).toBe('alta');
    expect(element.textContent).toContain('Trabajo, deporte canino');
  });

  it('calculates RER and MER when the button is pressed', () => {
    dogService.create(dogInput());
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector<HTMLButtonElement>(
      '.calc__action button',
    );

    expect(button?.disabled).toBe(false);
    button?.click();
    fixture.detectChanges();

    const result = fixture.componentInstance.result();
    expect(result?.status).toBe('ok');
    expect(result?.rerKcal).toBe(463);
    expect(result?.merMinKcal).toBe(727);
    expect(element.textContent).toContain('MER estimado');
    expect(element.textContent).toContain('463');
    expect(element.textContent).toContain('727');
  });

  it('derives a dog with an out-of-range BCS instead of showing numbers', () => {
    dogService.create(dogInput({ bcs: 6 }));
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.calc__action button')?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.result()?.status).toBe('referral');
    expect(element.textContent).toContain('No calculamos una recomendación');
    expect(element.textContent).toContain('4–5');
    expect(element.textContent).not.toContain('MER estimado');
  });

  it('shows an insufficient-data state for an invalid weight', () => {
    dogService.create(dogInput({ weightKg: 0 }));
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.calc__action button')?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.result()?.status).toBe('insufficient');
    expect(element.textContent).toContain('Completa el perfil');
    expect(element.textContent).toContain('peso válido');
  });

  it('hides the gestation checkbox for male dogs', () => {
    dogService.create(dogInput({ sex: 'macho' }));
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.check')).toHaveLength(2);
  });

  it('shows the gestation checkbox for female dogs', () => {
    dogService.create(dogInput());
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.check')).toHaveLength(3);
  });

  it('clears the result when the activity changes', () => {
    dogService.create(dogInput());
    const fixture = TestBed.createComponent(CalculatorPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.calc__action button')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.result()).not.toBeNull();

    const select = element.querySelector<HTMLSelectElement>('#calc-activity');
    select!.value = 'baja';
    select!.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.result()).toBeNull();
  });
});
