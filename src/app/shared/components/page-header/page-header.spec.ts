import { TestBed } from '@angular/core/testing';
import { PageHeader } from './page-header';

describe('PageHeader', () => {
  it('renders the title, eyebrow and description', async () => {
    const fixture = TestBed.createComponent(PageHeader);
    fixture.componentRef.setInput('eyebrow', 'Perfiles');
    fixture.componentRef.setInput('title', 'Mis perros');
    fixture.componentRef.setInput('description', 'Cada perro tiene su propia ficha.');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Mis perros');
    expect(element.querySelector('.page-header__eyebrow')?.textContent).toContain('Perfiles');
    expect(element.querySelector('.page-header__description')?.textContent).toContain(
      'Cada perro tiene su propia ficha.',
    );
  });
});
