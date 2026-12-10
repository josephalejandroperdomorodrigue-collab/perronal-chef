import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../icon/icon';
import { PageHeader } from '../page-header/page-header';

/**
 * Página provisional reutilizable.
 *
 * Se usa mientras construimos cada módulo, para que la navegación
 * ya funcione y el proyecto se pueda revisar etapa por etapa.
 */
@Component({
  selector: 'pc-feature-placeholder',
  imports: [PageHeader, Icon, RouterLink],
  template: `
    <pc-page-header [eyebrow]="eyebrow()" [title]="title()" [description]="description()" />

    <section class="placeholder">
      <div class="placeholder__main pc-card pc-card--padded">
        <span class="placeholder__badge pc-badge pc-badge--neutral">Próxima etapa</span>
        <h2>{{ emptyTitle() }}</h2>
        <p class="pc-muted">{{ emptyMessage() }}</p>

        <ul class="placeholder__list">
          @for (item of items(); track item) {
            <li>
              <span class="placeholder__check"><pc-icon name="check" [size]="14" /></span>
              <span>{{ item }}</span>
            </li>
          }
        </ul>
      </div>

      <aside class="placeholder__aside pc-card pc-card--padded">
        <span class="placeholder__aside-icon"><pc-icon [name]="icon()" [size]="26" /></span>
        <h3>Mientras tanto</h3>
        <p class="pc-muted">
          Explora el panel principal o revisa las fuentes nutricionales que sustentan el proyecto.
        </p>
        <div class="placeholder__links">
          <a class="pc-btn pc-btn--secondary pc-btn--sm" routerLink="/dashboard">
            Ir al panel
          </a>
          <a class="pc-btn pc-btn--ghost pc-btn--sm" routerLink="/fuentes">
            Ver fuentes
          </a>
        </div>
      </aside>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .placeholder {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(240px, 1fr);
      gap: 1rem;
      align-items: start;
    }

    .placeholder__main h2 {
      margin-top: 0.75rem;
      font-size: 1.35rem;
      letter-spacing: -0.02em;
      color: var(--pc-forest-deep);
    }

    .placeholder__main > p {
      margin-top: 0.4rem;
      max-width: 60ch;
      font-size: 0.9rem;
      line-height: 1.65;
    }

    .placeholder__list {
      display: grid;
      gap: 0.7rem;
      margin-top: 1.4rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--pc-line);
    }

    .placeholder__list li {
      display: flex;
      align-items: flex-start;
      gap: 0.6rem;
      font-size: 0.88rem;
      line-height: 1.45;
      color: var(--pc-ink);
    }

    .placeholder__check {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
      width: 1.25rem;
      height: 1.25rem;
      margin-top: 0.05rem;
      border-radius: 999px;
      background: var(--pc-mint);
      color: var(--pc-forest);
    }

    .placeholder__aside {
      display: grid;
      gap: 0.55rem;
      align-content: start;
      background: linear-gradient(160deg, var(--pc-white), var(--pc-mint));
    }

    .placeholder__aside-icon {
      display: grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      border-radius: 14px;
      background: var(--pc-white);
      color: var(--pc-forest);
      box-shadow: var(--pc-shadow-sm);
    }

    .placeholder__aside h3 {
      margin-top: 0.35rem;
      font-size: 1rem;
      color: var(--pc-forest-deep);
    }

    .placeholder__aside p {
      font-size: 0.84rem;
      line-height: 1.6;
    }

    .placeholder__links {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 0.5rem;
    }

    @media (max-width: 820px) {
      .placeholder {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FeaturePlaceholder {
  readonly eyebrow = input('Módulo');
  readonly title = input.required<string>();
  readonly description = input('');
  readonly emptyTitle = input('Estamos preparando este módulo');
  readonly emptyMessage = input(
    'La estructura ya está creada. En la siguiente etapa conectaremos los datos y los formularios.',
  );
  readonly icon = input<IconName>('info');
  readonly items = input<readonly string[]>([]);
}
