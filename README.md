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

## Arquitectura

El código sigue una versión liviana de **clean architecture**: tres capas, con las dependencias apuntando siempre hacia el dominio.

```
            ┌───────────────────────────────┐
            │  UI: components/ + hooks/     │  React, Next.js, TanStack Query
            └──────────────┬────────────────┘
                           │ usa
            ┌──────────────▼────────────────┐
            │  domain/                      │  TypeScript puro: entidades,
            │                               │  reglas e interfaces (puertos)
            └──────────────▲────────────────┘
                           │ implementa
            ┌──────────────┴────────────────┐
            │  infrastructure/              │  HTTP, DTOs de la API y mappers
            └───────────────────────────────┘
```

```
src/
├── app/                        # Rutas de Next.js: layout y página
├── domain/                     # Sin React, sin fetch, sin Next
│   ├── character.ts            # Entidad Character y filtros
│   ├── episode.ts              # Entidad Episode
│   ├── page.ts                 # Page<T>: resultado paginado
│   ├── comparison.ts           # Reglas: dividir episodios, reglas de selección
│   └── repositories.ts         # Puertos: CharacterRepository, EpisodeRepository
├── infrastructure/
│   ├── http/httpClient.ts      # fetch + ApiError
│   └── rickAndMorty/
│       ├── dtos.ts             # Forma cruda de las respuestas de la API
│       ├── mappers.ts          # DTO → entidad de dominio
│       └── restRepositories.ts # Implementación REST de los puertos
├── hooks/                      # Casos de uso en React: useCharacters, useEpisodeComparison,
│                               # useCharacterSelection, useRepositories (inyección)
├── components/                 # UI, una carpeta por componente (tsx + css + test)
│   └── Providers/              # Raíz de composición: elige las implementaciones concretas
└── test/                       # Setup, fixtures y repositorios falsos
```

**¿Por qué no hay carpetas "backend" y "frontend"?** Porque no hay backend propio: todo el código corre en el navegador y el backend es la API pública de Rick and Morty. La separación que importa es entre **dominio** (qué hace la app), **infraestructura** (de dónde salen los datos) y **UI** (cómo se muestran). Si hiciera falta un backend propio (por ejemplo, para esconder una API key), sería otra implementación de los mismos puertos, del lado del servidor, con Route Handlers de Next.

**Decisiones**
- **Entidades propias + mappers.** La API devuelve los episodios como URLs y usa `air_date`. El mapper lo traduce una sola vez a `episodeIds: number[]` y `airDate`. Si la API cambia, solo cambia `infrastructure/`.
- **Inversión de dependencias.** Los hooks dependen de las interfaces de `domain/repositories.ts`, no de la API. Las implementaciones se inyectan con un Context en `Providers`, el único lugar que conoce la implementación REST. Cambiar a GraphQL sería escribir otro repositorio y cambiar una línea.
- **Dominio puro y testeable.** `comparison.ts` contiene las reglas del challenge (solo #1 / compartidos / solo #2, y no elegir el mismo personaje dos veces) y se testea sin React ni mocks.
- **Segregación de interfaces.** `splitEpisodeIds` recibe `Pick<Character, "episodeIds">`: solo lo que usa.
- La selección es estado local (fuente de verdad) espejado a la URL. Así dos clics seguidos nunca leen una URL desactualizada (hay un test de regresión para esto).
- **Qué dejé fuera a propósito:** una capa formal de casos de uso (los hooks cumplen ese rol, que es lo idiomático en React) y la organización por features (`features/characters`, `features/episodes`), que convendría si la app creciera.

## Tests

48 tests en 8 archivos. Cada capa se testea con su herramienta:

- **Dominio** (`comparison.test.ts`): división en tres grupos, casos borde y reglas de selección. Sin mocks.
- **Infraestructura** (`mappers.test.ts`, `restRepositories.test.ts`): traducción DTO → dominio, query params, 404 → vacío, errores y request único de episodios, simulando `fetch`.
- **UI** (`CharacterCard`, `Pagination`, `EpisodeList`): render, interacción y estados.
- **Integración** (`CharacterComparator.test.tsx`): la app completa con **repositorios en memoria inyectados**, sin red. Cubre listados, validación antes de seleccionar, las tres listas, que los episodios se pidan una sola vez, mismo personaje bloqueado, deselección, URL, clear, paginación independiente, filtro por especie, búsqueda sin resultados y retry ante error.
- `useRepositories.test.tsx`: falla con un mensaje claro si falta el provider.

## Deploy

Deployado en Vercel: https://rick-and-morty-challenge-ten.vercel.app. Cada push a `main` redeploya automáticamente.
