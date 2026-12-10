import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login';

describe('LoginPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('starts with an invalid form', () => {
    const fixture = TestBed.createComponent(LoginPage);
    expect(fixture.componentInstance.form.invalid).toBe(true);
  });

  it('shows validation messages after touching the fields', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const page = fixture.componentInstance;

    page.form.markAllAsTouched();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('El correo es obligatorio.');
    expect(element.textContent).toContain('La contraseña es obligatoria.');
  });

  it('toggles the password visibility', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const toggle = element.querySelector<HTMLButtonElement>('.auth-form__toggle');

    expect(element.querySelector('#login-password')?.getAttribute('type')).toBe('password');

    toggle?.click();
    fixture.detectChanges();

    expect(element.querySelector('#login-password')?.getAttribute('type')).toBe('text');
  });

  it('renders the local Golden Retriever photo as decorative brand art', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const photo = fixture.nativeElement.querySelector(
      '.auth__photo',
    ) as HTMLImageElement | null;

    expect(photo?.getAttribute('src')).toBe('golden-retriever.webp');
    expect(photo?.getAttribute('aria-hidden')).toBe('true');
  });

  it('omits the desktop logo and benefit list from the photo panel', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.auth__logo')).toBeNull();
    expect(element.querySelector('.auth__features')).toBeNull();
  });
});
