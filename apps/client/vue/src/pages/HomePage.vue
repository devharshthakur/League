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
  <section>
    <h1 class="text-2xl font-bold">Todos</h1>
    <p class="mt-1 text-sm text-slate-400">
      Add, complete, and remove tasks. State is shared with the About page.
    </p>

    <form class="mt-6 flex gap-2" @submit.prevent="handleSubmit">
      <input
        v-model="draft"
        placeholder="What needs doing?"
        class="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-slate-500"
      />
      <button
        type="submit"
        class="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
      >
        Add
      </button>
    </form>

    <p v-if="todos.length === 0" class="mt-6 text-sm text-slate-500">No todos yet.</p>
    <ul v-else class="mt-6 space-y-2">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @toggle="toggleTodo"
        @remove="removeTodo"
      />
    </ul>

    <p class="mt-6 text-sm text-slate-400">{{ remaining }} remaining · {{ done }} done</p>
  </section>
</template>
