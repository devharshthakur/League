<script setup lang="ts">
  import type { Todo } from "#composables/useTodos.ts";

  defineProps<{ todo: Todo }>();
  const emit = defineEmits<{ toggle: [id: string]; remove: [id: string] }>();
</script>

<template>
  <li class="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2">
    <input
      type="checkbox"
      :checked="todo.done"
      class="size-4 accent-neutral-100"
      @change="emit('toggle', todo.id)"
    />
    <span :class="todo.done ? 'text-neutral-500 line-through' : 'text-neutral-100'">
      {{ todo.text }}
    </span>
    <button
      type="button"
      class="ml-auto text-sm text-neutral-500 transition hover:text-neutral-300"
      @click="emit('remove', todo.id)"
    >
      Remove
    </button>
  </li>
</template>
