<script setup lang="ts">
  import { ref } from "vue";
  import TodoItem from "#components/TodoItem.vue";
  import { useTodos } from "#composables/useTodos.ts";

  const { todos, addTodo, toggleTodo, removeTodo, done, remaining } = useTodos();
  const draft = ref("");

  function handleSubmit() {
    addTodo(draft.value);
    draft.value = "";
  }
</script>

<template>
  <section class="w-full max-w-xl text-center">
    <h1 class="text-2xl font-bold">Todos</h1>
    <p class="mt-1 text-sm text-neutral-400">Add, complete, and remove tasks.</p>

    <form class="mt-6 flex gap-2" @submit.prevent="handleSubmit">
      <input
        v-model="draft"
        placeholder="What needs doing?"
        class="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-left text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-500"
      />
      <button
        type="submit"
        class="rounded-lg bg-neutral-100 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-300"
      >
        Add
      </button>
    </form>

    <dl class="mt-6 grid grid-cols-3 gap-3">
      <div class="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
        <dt class="text-xs tracking-wide text-neutral-500 uppercase">Total</dt>
        <dd class="mt-1 text-2xl font-bold">{{ todos.length }}</dd>
      </div>
      <div class="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
        <dt class="text-xs tracking-wide text-neutral-500 uppercase">Done</dt>
        <dd class="mt-1 text-2xl font-bold">{{ done }}</dd>
      </div>
      <div class="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
        <dt class="text-xs tracking-wide text-neutral-500 uppercase">Remaining</dt>
        <dd class="mt-1 text-2xl font-bold">{{ remaining }}</dd>
      </div>
    </dl>

    <p v-if="todos.length === 0" class="mt-6 text-sm text-neutral-500">No todos yet.</p>
    <ul v-else class="mt-6 space-y-2 text-left">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @toggle="toggleTodo"
        @remove="removeTodo"
      />
    </ul>
  </section>
</template>
