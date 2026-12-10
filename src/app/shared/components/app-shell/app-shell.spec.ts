import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppShell } from './app-shell';

describe('AppShell', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('renders the seven navigation links', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.nav__link')).toHaveLength(7);
    expect(element.textContent).toContain('Perronal');
  });

  it('does not render the educational context indicator', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.topbar__context')).toBeNull();
    expect(element.textContent).not.toContain('Herramienta educativa de nutrición canina');
  });

  it('toggles the mobile menu with the button', async () => {
    const fixture = TestBed.createComponent(AppShell);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector<HTMLButtonElement>('.menu-btn');

    expect(button).toBeTruthy();
    expect(button?.getAttribute('aria-expanded')).toBe('false');

    button?.click();
    fixture.detectChanges();

    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('.overlay')).toBeTruthy();
  });
});
