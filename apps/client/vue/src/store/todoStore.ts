import { computed, ref } from "vue";
import { defineStore } from "pinia";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export const useTodoStore = defineStore("todos", () => {
  const todos = ref<Todo[]>([]);

  const done = computed(() => todos.value.filter((todo) => todo.done).length);
  const remaining = computed(() => todos.value.length - done.value);

  function addTodo(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    todos.value.push({ id: crypto.randomUUID(), text: trimmed, done: false });
  }

  function toggleTodo(id: string) {
    const todo = todos.value.find((item) => item.id === id);
    if (todo) todo.done = !todo.done;
  }

  function removeTodo(id: string) {
    const index = todos.value.findIndex((item) => item.id === id);
    if (index !== -1) todos.value.splice(index, 1);
  }

  return { todos, done, remaining, addTodo, toggleTodo, removeTodo };
});
