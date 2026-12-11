<script setup lang="ts">
  import { useTodos } from "#composables/useTodos.ts";

  const { todos, done, remaining } = useTodos();
</script>

<template>
  <section>
    <h1 class="text-2xl font-bold">About</h1>
    <p class="mt-1 text-sm text-slate-400">
      The todo state lives in a shared composable, so every route reads the same list.
    </p>

    <dl class="mt-6 grid grid-cols-3 gap-3">
      <div class="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <dt class="text-xs tracking-wide text-slate-500 uppercase">Total</dt>
        <dd class="mt-1 text-2xl font-bold">{{ todos.length }}</dd>
      </div>
      <div class="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <dt class="text-xs tracking-wide text-slate-500 uppercase">Done</dt>
        <dd class="mt-1 text-2xl font-bold">{{ done }}</dd>
      </div>
      <div class="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <dt class="text-xs tracking-wide text-slate-500 uppercase">Remaining</dt>
        <dd class="mt-1 text-2xl font-bold">{{ remaining }}</dd>
      </div>
    </dl>
  </section>
</template>
