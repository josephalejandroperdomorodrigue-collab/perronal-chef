# Perronal Chef

Aplicación web académica para organizar la alimentación y el seguimiento nutricional de perros.

> **Estado actual: Etapas 0, 1, 2 y 3 completadas.** Proyecto Angular 22, identidad visual,
> layout responsive, navegación, dashboard, registro de fuentes nutricionales, autenticación
> simulada, CRUD de perros con condición corporal y calculadora de energía RER/MER con
> derivación veterinaria para casos fuera de alcance. La alimentación, el planificador y el
> seguimiento tienen su ruta protegida y su pantalla base.

---

## 1. Requisitos

- Node.js **22.22.3+, 24.15+ o 26+** (el proyecto se creó y probó con Node 26.11.1).
- npm 11 o superior.
- Angular CLI 22 (se instala como dependencia del proyecto; no hace falta instalarlo global).

> En Windows, si PowerShell bloquea `npm.ps1`, ejecuta los comandos con `cmd /c`
> o cambia la política de ejecución. Ejemplo:
>
> ```powershell
> cmd /c "npm start"
> ```

---

## 2. Cómo ejecutar el proyecto

```bash
npm install
npm start
```

Abre `http://localhost:4200`.

### Pruebas unitarias

```bash
cmd /c "npx ng test --watch=false"
```

El proyecto usa **Vitest** (el runner que incluye Angular 22) y archivos `.spec.ts`.

### Compilar para producción

```bash
cmd /c "npm run build"
```

El resultado queda en `dist/perronal-chef/`.

---

## 3. Estructura

```text
src/
├─ app/
│  ├─ core/
│  │  ├─ models/                 Interfaces compartidas (usuario, perro, fuente)
│  │  ├─ auth/                   Autenticación simulada, sesión y guards
│  │  └─ storage/                localStorage versionado (prefijo v1)
│  ├─ data/
│  │  └─ nutrition/              Base de conocimiento nutricional
│  │     ├─ sources.ts           Registro de fuentes, versiones y alcance
│  │     └─ energy.ts            Factores FEDIAF y referencias por edad
│  ├─ shared/
│  │  └─ components/
│  │     ├─ app-shell/           Layout con barra lateral, usuario y navegación
│  │     ├─ page-header/         Encabezado reutilizable
│  │     ├─ empty-state/         Estado vacío reutilizable
│  │     ├─ feature-placeholder/ Página provisional de cada módulo
│  │     └─ icon/                Iconografía SVG propia
│  ├─ features/
│  │  ├─ auth/                   Login, registro y layout de autenticación
│  │  ├─ dashboard/              Panel principal
│  │  ├─ dogs/                   CRUD de perros, servicio y utilidades
│  │  ├─ nutrition/              Calculadora, servicio de energía y fuentes
│  │  ├─ meals/                  Registro de alimentación
│  │  ├─ planner/                Planificador semanal
│  │  └─ tracking/               Seguimiento de peso
│  ├─ app.routes.ts              Rutas con carga diferida y guards
│  └─ app.config.ts              Configuración de Angular
├─ styles.css                    Tokens de diseño y estilos globales
└─ index.html
```

### Identidad visual

Los colores viven en `src/styles.css` como variables CSS:

```css
--pc-forest: #244b3c;
--pc-sage: #789b78;
--pc-mint: #e8f0e6;
--pc-cream: #f7f5ef;
```

Cambiar un token actualiza toda la aplicación.

---

## 4. Autenticación simulada

La app pide crear una cuenta antes de entrar. Las cuentas viven **solo en este navegador**,
bajo las claves `perronalchef:v1:users` y `perronalchef:v1:session`.

- La contraseña se guarda con **sal aleatoria + hash SHA-256**, nunca en texto plano.
- Las rutas privadas usan `authGuard`; si no hay sesión, redirigen a `/login` y recuerdan
  la ruta original en `returnUrl`.
- `guestGuard` evita que un usuario con sesión vuelva a ver `/login` o `/registro`.
- El botón **Cerrar sesión** borra la sesión pero conserva la cuenta.
- La sesión se restaura al recargar la página.

> **Límite importante:** esto es una simulación académica. No hay servidor, tokens,
> recuperación de contraseña ni protección real contra ataques. No uses contraseñas reales.
> En una versión de producción la autenticación debe vivir en un backend.

---

## 5. Perfiles de perros

El CRUD vive en `src/app/features/dogs/`:

| Archivo | Función |
|---|---|
| `dog.service.ts` | Crear, listar, editar y eliminar perros por usuario |
| `dogs-page.*` | Lista con tarjetas, estado vacío y confirmación de borrado |
| `dog-form-page.*` | Formulario de alta y edición con validaciones |
| `dog.utils.ts` | Edad legible, peso, sexo y categorías de condición corporal |

- Rutas: `/perros`, `/perros/nuevo` y `/perros/:id/editar`.
- Datos: nombre, raza, sexo, fecha de nacimiento, peso, condición corporal y notas.
- Todos los perros se guardan en `perronalchef:v1:dogs`, pero cada uno lleva `userId`.
  El servicio filtra por la sesión activa, así una cuenta nunca ve los perros de otra.
- Validaciones: nombre obligatorio (2–40), fecha obligatoria y no futura, peso entre
  0,5 y 90 kg, condición corporal entera de 1 a 9 y notas de hasta 300 caracteres.
- La condición corporal usa la **escala WSAVA de 9 puntos**. El rango 4–5 se muestra como
  ideal; fuera de ese rango la app avisa y recomienda consultar a un veterinario.
- El dashboard muestra el número real de perros, el último peso y un resumen de perfiles.

> **Límite:** la condición corporal es una referencia de cribado, no un diagnóstico.
> La energía se estima en la Etapa 3; la app no formula dietas ni ajusta enfermedades.

---

## 6. Base de conocimiento y cálculo energético

El proyecto separa **datos**, **lógica** e **interfaz**:

- `src/app/data/nutrition/sources.ts` guarda el registro de fuentes.
- `src/app/data/nutrition/energy.ts` contiene los factores de actividad y las referencias
  por edad, con su tabla y versión.
- `src/app/features/nutrition/energy.service.ts` valida el caso y calcula RER/MER.
- La pantalla **Fuentes** muestra organización, documento, versión, alcance, uso y enlace.
- Ningún cálculo lleva números "mágicos": cada valor está asociado a una tabla y una versión.

### Fórmulas y tablas

| Cálculo | Fórmula / tabla | Fuente |
|---|---|---|
| RER | `70 × peso(kg)^0,75` | NRC 2006 |
| MER de mantenimiento por actividad (DER) | factor × `peso(kg)^0,75` | FEDIAF 2025, Tabla VII-7 |
| Referencia por edad | rango × `peso(kg)^0,75` | FEDIAF 2025, Tabla VII-6 |

Factores de actividad usados (kcal ME/kg^0,75):

| Nivel | Factor |
|---|---|
| Baja (<1 h/día) | 95 |
| Moderada (1–3 h, baja intensidad) | 110 |
| Moderada (1–3 h, alta intensidad) | 125 |
| Alta (3–6 h o trabajo) | 150–175 |
| Tendencia a obesidad | ≤90 |

Referencias por edad (kcal ME/kg^0,75):

| Edad | Valor central (rango) |
|---|---|
| 1–2 años | 130 (125–140) |
| 3–7 años | 110 (95–130) |
| Más de 7 años | 95 (80–120) |

> La app muestra el **rango entre paréntesis** de la tabla VII-6. La referencia por edad es
> una tabla **alternativa** a la de actividad: no se suma al MER calculado.

### Reglas de seguridad

- Solo calcula para perros de **12 meses o más**, con BCS **4–5** y sin condiciones marcadas.
- Deriva a un veterinario si hay cachorro, gestación/lactancia, enfermedad, dieta terapéutica,
  plan de pérdida de peso o BCS fuera de 4–5. En esos casos **no muestra cifras**.
- Si faltan peso, BCS o una fecha de nacimiento válida, muestra "Faltan datos" y un enlace
  para revisar el perfil.
- Los perros mayores de 7 años sí pueden calcularse si están sanos, pero reciben una
  advertencia porque FEDIAF ofrece una referencia específica de 80–120 kcal/kg^0,75.
- La energía estimada **no** es una dieta completa: no evalúa proteínas, grasas, minerales
  ni vitaminas.
- No se usan los factores de razas gigantes ni de condiciones extremas porque el MVP no
  tiene información suficiente para aplicarlos con seguridad.

### Fuentes prioritarias

- **FEDIAF 2025** — guías nutricionales para alimentos completos y complementarios.
- **WSAVA** — guías globales de nutrición, condición corporal y calorías para adultos sanos.
- **AAHA 2014** — guía de manejo de peso.
- **NRC 2006** — referencia científica para la fórmula del gasto energético en reposo.

### Límites declarados

- La app **no** sustituye la evaluación de un veterinario.
- **No** formula dietas terapéuticas.
- **No** presenta recetas caseras o BARF como nutricionalmente completas.
- **No** inventa porcentajes universales de macronutrientes.
- Cuando no hay información confiable, muestra una advertencia en lugar de un resultado.

---

## 7. Hoja de ruta

- [x] **Etapa 0** — Proyecto Angular 22, sistema de diseño, layout, rutas y fuentes.
- [x] **Etapa 1** — Registro, login, sesión local, guards y dashboard personalizado.
- [x] **Etapa 2** — CRUD de perros, condición corporal y dashboard conectado.
- [x] **Etapa 3** — Calculadora RER/MER, fuentes, derivación y estados de datos insuficientes.
- [ ] **Etapa 4** — Registro de comidas e historial.
- [ ] **Etapa 5** — Planificador semanal y comidas realizadas.
- [ ] **Etapa 6** — Seguimiento de peso, gráfico SVG, pruebas finales y despliegue.

---

## 8. Nota académica

Perronal Chef es una herramienta educativa y de organización nutricional. No es un
producto veterinario, no reemplaza una consulta profesional y no debe usarse para
diagnosticar, tratar ni prescribir dietas.
