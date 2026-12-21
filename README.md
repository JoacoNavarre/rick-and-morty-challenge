# Rick & Morty Episode Matcher

🔗 **Demo:** https://rick-and-morty-challenge-ten.vercel.app

Challenge Frontend Developer (Next.js). Elegí un personaje en **Character #1** y otro en **Character #2** y la app muestra:

- **Character #1 - Only Episodes**: episodios donde aparece solo el personaje #1.
- **Characters #1 & #2 - Shared Episodes**: episodios donde aparecen ambos.
- **Character #2 - Only Episodes**: episodios donde aparece solo el personaje #2.

Datos de [rickandmortyapi.com](https://rickandmortyapi.com/) (REST).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **TanStack Query** para fetching, caché, estados de carga/error y paginación sin saltos (`keepPreviousData`)
- **CSS Modules** (sin dependencias de UI)
- **Vitest** + **Testing Library** para tests unitarios y de integración

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests
npm run lint
npm run typecheck
npm run build
```

## Funcionalidad

**Requerida**
- Dos listados de personajes paginados e independientes (`Character #1` y `Character #2`).
- Cada personaje como card con imagen, nombre, status (indicador de color) y especie.
- Tres secciones de episodios, calculadas a partir de los personajes seleccionados.
- **Validación**: las secciones de episodios no se muestran hasta tener un personaje seleccionado en cada lado; el mensaje indica cuál falta.

**Extras (Plus)**
- 🔍 Búsqueda por nombre (con debounce) y filtros por status y por especie en cada panel, independientes entre sí. El filtro de especie de la API es parcial: "Human" también trae "Humanoid".
- 🔗 La comparación vive en la URL (`?c1=1&c2=2`): sobrevive a un reload y se puede compartir como link.
- Barra con la comparación actual y botón para limpiar la selección.
- 🚫 No se puede elegir el mismo personaje en ambos lados (la card del otro panel queda deshabilitada con "Selected as #N").
- 🔁 Click en una card seleccionada la deselecciona.
- ⚡ Todos los episodios de ambos personajes se traen en **un solo request** (`/episode/[1,2,3]`) y se cachean (`staleTime: Infinity`, los episodios no cambian). Al seleccionar desde la lista, el personaje se siembra en la caché: no hay request extra.
- Skeletons de carga, estados vacíos ("no comparten episodios", "sin resultados") y estado de error con *Try again*.
- La API responde 404 cuando un filtro no tiene resultados: se trata como lista vacía, no como error.
- Accesibilidad: cards como `button` con `aria-pressed`, labels en inputs, regiones con `aria-labelledby`, foco visible, `prefers-reduced-motion`.
- Responsive (paneles y secciones se apilan en pantallas chicas).

## Estructura

```
src/
├── app/                      # layout, página y estilos globales
├── components/
│   ├── CharacterComparator/  # orquesta selección + paneles + episodios
│   ├── CharacterPanel/       # listado paginado con filtros (uno por slot)
│   ├── CharacterCard/
│   ├── CharacterFilters/
│   ├── Pagination/
│   ├── SelectionBar/         # resumen de la comparación y clear
│   ├── EpisodesBoard/        # validación + las tres secciones
│   ├── EpisodeList/
│   ├── StatusDot/
│   └── Providers/            # QueryClientProvider
├── hooks/                    # useCharacters, useCharacterSelection, useEpisodeComparison, useDebouncedValue
├── lib/
│   ├── api/                  # cliente HTTP, endpoints y query keys
│   └── episodes/             # lógica pura de comparación de episodios
├── types/                    # tipos de la API
└── test/                     # setup, fixtures y helpers de tests
```

**Decisiones**
- La lógica de negocio (dividir episodios en *solo #1 / compartidos / solo #2*) es una función pura en `lib/episodes/compareEpisodes.ts`, separada de React y testeada aparte.
- La capa de API no sabe de React; los hooks no saben de HTML; los componentes de presentación (`CharacterCard`, `EpisodeList`, `Pagination`) reciben todo por props.
- La selección es estado local (fuente de verdad) espejado a la URL. Así dos clics seguidos nunca leen una URL desactualizada (hay un test de regresión para esto).

## Tests

44 tests en 7 archivos:

- `compareEpisodes.test.ts`: parseo de ids, división en tres grupos, casos borde (sin episodios, sin compartidos, duplicados).
- `api.test.ts`: construcción de query params, 404 → vacío, errores, request único de episodios y normalización de respuesta.
- `useCharacterSelection.test.ts`: transición de estado de la selección.
- `CharacterCard`, `Pagination`, `EpisodeList`: render, interacción y estados.
- `CharacterComparator.test.tsx` (integración, con una API falsa): listados, validación antes de seleccionar, las tres listas con los episodios correctos, mismo personaje bloqueado, deselección, restaurar desde la URL, clear, paginación independiente, filtro por especie, búsqueda sin resultados y retry ante error.

## Deploy

Deployado en Vercel: https://rick-and-morty-challenge-ten.vercel.app. Cada push a `main` redeploya automáticamente.
