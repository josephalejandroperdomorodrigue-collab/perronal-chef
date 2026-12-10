import { NutritionSource } from '../../core/models/nutrition-source.model';

/**
 * Registro único de fuentes de Perronal Chef.
 *
 * Regla del proyecto: ningún cálculo nutricional puede usar un valor
 * que no esté asociado a una de estas fuentes.
 */
export const KNOWLEDGE_BASE_VERSION = '2025.09';

export const SOURCES_ACCESSED_AT = '9 de diciembre de 2026';

export const SOURCES: readonly NutritionSource[] = [
  {
    id: 'fediaf-2025',
    organization: 'FEDIAF · European Pet Food Industry Federation',
    title:
      'Nutritional Guidelines for Complete and Complementary Pet Food for Cats and Dogs',
    version: '2025',
    published: 'Septiembre de 2025',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://europeanpetfood.org/wp-content/uploads/2025/09/FEDIAF-Nutritional-Guidelines_2025-ONLINE.pdf',
    scope:
      'Niveles mínimos y máximos de nutrientes para alimentos completos y complementarios. Recomendaciones prácticas de energía para perros adultos, crecimiento y reproducción.',
    useInApp:
      'Tablas VII-6 y VII-7 para estimar el gasto energético de perros adultos. Tablas III-3a y III-3b como referencia de nutrientes de un alimento completo. Factores de Atwater modificados para estimar la energía de una etiqueta.',
    kind: 'Guía nutricional',
  },
  {
    id: 'wsava-guidelines',
    organization: 'WSAVA · World Small Animal Veterinary Association',
    title: 'Global Nutrition Guidelines and Nutritional Toolkit',
    version: 'Guías 2011 · toolkit actualizado',
    published: '2011, con recursos actualizados hasta 2025',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://wsava.org/global-guidelines/global-nutrition-guidelines/',
    scope:
      'Evaluación nutricional, condición corporal, historia dietética y recomendaciones generales para equipos veterinarios y propietarios.',
    useInApp:
      'Marco general de evaluación nutricional. No se usa como tabla de requerimientos individuales.',
    kind: 'Guía clínica',
  },
  {
    id: 'wsava-calories',
    organization: 'WSAVA · Global Nutrition Committee',
    title: 'Calorie Needs for Healthy Adult Dogs',
    version: 'Actualización de julio de 2020',
    published: 'Julio de 2020',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://wsava.org/wp-content/uploads/2020/07/Calorie-Needs-for-Healthy-Adult-Dogs-updated-July-2020.pdf',
    scope:
      'Rangos orientativos de calorías para perros adultos sanos en condición corporal ideal. No sustituye una evaluación individual.',
    useInApp:
      'Contraste del rango 95–130 kcal ME/kg^0.75 en perros adultos. Refuerza que el resultado es un punto de partida, no una prescripción.',
    kind: 'Herramienta',
  },
  {
    id: 'wsava-bcs',
    organization: 'WSAVA · Global Nutrition Committee',
    title: 'Body Condition Score – Dog (escala de 9 puntos)',
    version: '2025',
    published: 'Junio de 2025',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://wsava.org/wp-content/uploads/2025/06/WSAVA_BCSCat_BCSDog_Nutrition_250612.pdf',
    scope:
      'Escala visual y táctil de condición corporal. El puntaje ideal de referencia es 4–5 sobre 9.',
    useInApp:
      'La calculadora pedirá la condición corporal antes de estimar energía. Si el puntaje está fuera de 4–5, se deriva a evaluación veterinaria.',
    kind: 'Herramienta',
  },
  {
    id: 'wsava-raw',
    organization: 'WSAVA · Global Nutrition Committee',
    title: 'Raw Meat Based Diets for Pets',
    version: '2021',
    published: '2021',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://wsava.org/wp-content/uploads/2021/04/Raw-Meat-Based-Diets-for-Pets_WSAVA-Global-Nutrition-Toolkit.pdf',
    scope:
      'Riesgos microbiológicos y nutricionales de las dietas basadas en carne cruda, tanto para el animal como para las personas del hogar.',
    useInApp:
      'Advertencia visible cuando se registra alimentación BARF. La app no valida ni formula dietas crudas como completas.',
    kind: 'Herramienta',
  },
  {
    id: 'aaha-weight',
    organization: 'AAHA · American Animal Hospital Association',
    title: '2014 AAHA Weight Management Guidelines for Dogs and Cats',
    version: '2014',
    published: '2014 · JAAHA 50(1):1–11',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://doi.org/10.5326/JAAHA-MS-6331',
    scope:
      'Manejo clínico del peso, evaluación del paciente y seguimiento. El diseño de un plan de pérdida de peso requiere supervisión veterinaria.',
    useInApp:
      'Advertencia y derivación cuando el perro está por debajo o por encima del rango de condición corporal ideal.',
    kind: 'Guía clínica',
  },
  {
    id: 'nrc-2006',
    organization: 'National Research Council · The National Academies',
    title: 'Nutrient Requirements of Dogs and Cats',
    version: '2006',
    published: '2006',
    accessed: SOURCES_ACCESSED_AT,
    url: 'https://nap.nationalacademies.org/catalog/10668/nutrient-requirements-of-dogs-and-cats',
    scope:
      'Referencia científica de requerimientos nutricionales y energía. Es la base que citan las guías veterinarias para la fórmula del gasto energético en reposo.',
    useInApp:
      'Fórmula educativa RER = 70 × peso(kg)^0.75. No se usa para prescribir dietas ni para ajustar enfermedades.',
    kind: 'Documento científico',
  },
] as const;
