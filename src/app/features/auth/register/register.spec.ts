import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RegisterPage } from './register';

describe('RegisterPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('rejects a password confirmation that does not match', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    const page = fixture.componentInstance;

    page.form.setValue({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
      confirmPassword: 'distinta123',
    });

    expect(page.form.hasError('passwordsMismatch')).toBe(true);

    page.form.markAllAsTouched();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Las contraseñas no coinciden.');
  });

  it('accepts matching passwords', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    const page = fixture.componentInstance;

    page.form.setValue({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
      confirmPassword: 'secreto123',
    });

    expect(page.form.valid).toBe(true);
  });

  it('starts with an empty, invalid form', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    expect(fixture.componentInstance.form.invalid).toBe(true);
  });
});
