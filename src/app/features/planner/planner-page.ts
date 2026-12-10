import { Component } from '@angular/core';
import { FeaturePlaceholder } from '../../shared/components/feature-placeholder/feature-placeholder';

@Component({
  selector: 'pc-planner-page',
  imports: [FeaturePlaceholder],
  template: `
    <pc-feature-placeholder
      eyebrow="Organización"
      title="Planificador"
      description="Organiza desayuno, almuerzo y cena, consulta lo programado y marca cada comida como realizada."
      icon="calendar"
      emptyTitle="La semana empieza aquí"
      emptyMessage="Muy pronto podrás crear horarios y marcar las comidas completadas."
      [items]="items"
    />
  `,
})
export class PlannerPage {
  readonly items = [
    'Horarios de desayuno, almuerzo y cena.',
    'Vista semanal por perro.',
    'Comidas programadas y pendientes.',
    'Marcar una comida como realizada.',
    'Copiar el plan de una semana a otra.',
  ];
}
