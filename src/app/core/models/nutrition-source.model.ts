/**
 * Metadatos de una fuente nutricional.
 *
 * Cada valor que se muestre en la aplicación debe poder rastrearse
 * hasta un documento, una versión y una fecha concretas.
 */
export interface NutritionSource {
  id: string;
  organization: string;
  title: string;
  version: string;
  published: string;
  accessed: string;
  url: string;
  /** Qué cubre la fuente y qué no. */
  scope: string;
  /** Para qué se usa exactamente dentro de Perronal Chef. */
  useInApp: string;
  kind: 'Guía clínica' | 'Guía nutricional' | 'Documento científico' | 'Herramienta';
}
