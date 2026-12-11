# League Vue Client

The Vue client for League, part of the League pnpm monorepo as `@league/client-vue`.

It is a small todo app that covers the client bootstrap: routing, shared state, Tailwind styling, and a `components` / `composables` / `store` layout.

## What's included

- Vue 3 and TypeScript
- Vite 8 with the Vue plugin
- Tailwind CSS 4
- Vue Router 5
- Pinia for todo state management
- ESLint with Vue support, and Prettier

## Getting started

Install dependencies from the repository root:

```sh
pnpm install
```

Run the app:

```sh
pnpm --filter @league/client-vue dev
```

Or from this directory:

```sh
pnpm dev
```

- Development: <http://localhost:5174>
- Production preview: <http://localhost:4174>

## Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `pnpm dev`        | Start the development server |
| `pnpm build`      | Type-check and build         |
| `pnpm preview`    | Preview the production build |
| `pnpm lint`       | Run ESLint                   |
| `pnpm type-check` | Run `vue-tsc`                |
| `pnpm format`     | Format files with Prettier   |

## Project structure

```text
src/
├── App.vue        Layout and router outlet
├── assets/        Imported assets (images, fonts)
├── components/    Reusable UI (NavBar, TodoItem)
├── composables/   Store access wrapper
├── css/           Tailwind entry
├── main.ts        App entry
├── pages/         Route pages
├── routes/        Route definitions
└── store/         Pinia todo store
```

## Routing

Routes live in `src/routes/index.ts`. The router uses `createWebHistory`, and `App.vue` renders pages through `<RouterView />`. The navbar is the `NavBar` component in `src/components/NavBar.vue`; `App.vue` renders it above `<RouterView />` as the global layout, so it persists across the Todos and About pages without remounting on navigation.

To add a page:

1. Create `src/pages/SettingsPage.vue`.
2. Import it in `src/routes/index.ts`.
3. Add an entry to the `routes` array.

```ts
import SettingsPage from "@/pages/SettingsPage.vue";

{
  path: "/settings",
  name: "settings",
  component: SettingsPage,
}
```

Add a link in `src/components/NavBar.vue` when needed:

```vue
<RouterLink to="/settings">Settings</RouterLink>
```

## Path alias

`#` aliases live in `package.json` under `imports`.

```ts
import { useTodos } from "#composables/useTodos.ts";
import { useTodoStore } from "#store/todoStore.ts";
```

Available aliases: `#components`, `#composables`, `#store`, `#hooks`, `#css`, `#routes`, and `#assets`.

## Documentation

- [Vue](https://vuejs.org/)
- [Vue Router](https://router.vuejs.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
