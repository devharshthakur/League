<script setup lang="ts">
  import { RouterLink, RouterView } from "vue-router";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
    <header class="border-b border-neutral-800">
      <nav class="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        <RouterLink to="/" class="text-lg font-bold">Todos</RouterLink>
        <div class="flex gap-1">
          <RouterLink
            to="/"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition hover:text-neutral-100"
            :class="$route.path === '/' ? 'bg-neutral-800 text-neutral-100' : 'text-neutral-400'"
          >
            Todos
          </RouterLink>
          <RouterLink
            to="/about"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition hover:text-neutral-100"
            :class="$route.path === '/about' ? 'bg-neutral-800 text-neutral-100' : 'text-neutral-400'"
          >
            About
          </RouterLink>
        </div>
      </nav>
    </header>
    <main class="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-6 py-12">
      <RouterView />
    </main>
  </div>
</template>
