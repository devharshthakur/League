<script setup lang="ts">
  import { RouterLink, RouterView } from "vue-router";
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <header class="border-b border-slate-800">
      <nav class="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        <span class="text-lg font-bold">League Todos</span>
        <div class="flex gap-1">
          <RouterLink
            to="/"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition hover:text-white"
            :class="$route.path === '/' ? 'bg-slate-800 text-white' : 'text-slate-400'"
          >
            Todos
          </RouterLink>
          <RouterLink
            to="/about"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition hover:text-white"
            :class="$route.path === '/about' ? 'bg-slate-800 text-white' : 'text-slate-400'"
          >
            About
          </RouterLink>
        </div>
      </nav>
    </header>
    <main class="mx-auto max-w-2xl px-6 py-12">
      <RouterView />
    </main>
  </div>
</template>
