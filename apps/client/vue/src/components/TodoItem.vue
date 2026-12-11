<script setup lang="ts">
  import type { Todo } from "#composables/useTodos.ts";

  defineProps<{ todo: Todo }>();
  const emit = defineEmits<{ toggle: [id: string]; remove: [id: string] }>();
</script>

<template>
  <li class="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
    <input
      type="checkbox"
      :checked="todo.done"
      class="size-4 accent-emerald-500"
      @change="emit('toggle', todo.id)"
    />
    <span :class="todo.done ? 'text-slate-500 line-through' : 'text-slate-100'">
      {{ todo.text }}
    </span>
    <button
      type="button"
      class="ml-auto text-sm text-slate-500 transition hover:text-red-400"
      @click="emit('remove', todo.id)"
    >
      Remove
    </button>
  </li>
</template>
