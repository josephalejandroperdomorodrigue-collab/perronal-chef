import { Component } from '@angular/core';
import { FeaturePlaceholder } from '../../shared/components/feature-placeholder/feature-placeholder';

@Component({
  selector: 'pc-tracking-page',
  imports: [FeaturePlaceholder],
  template: `
    <pc-feature-placeholder
      eyebrow="Evolución"
      title="Seguimiento"
      description="Registra cambios de peso, consulta el historial y visualiza la evolución en una gráfica clara."
      icon="chart"
      emptyTitle="Aún no hay datos de evolución"
      emptyMessage="Cuando registres el primer peso, aquí aparecerá la gráfica y el historial."
      [items]="items"
    />
  `,
})
export class TrackingPage {
  readonly items = [
    'Registro de peso con fecha y condición corporal.',
    'Historial cronológico por perro.',
    'Gráfico de evolución dibujado con SVG, sin librerías externas.',
    'Comparación con el rango de peso saludable según condición corporal.',
    'Acceso a los registros alimenticios del mismo período.',
  ];
}
