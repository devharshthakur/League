import { computed, reactive } from "vue";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

const todos = reactive<Todo[]>([]);

export function useTodos() {
  function addTodo(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    todos.push({ id: crypto.randomUUID(), text: trimmed, done: false });
  }

  function toggleTodo(id: string) {
    const todo = todos.find((item) => item.id === id);
    if (todo) todo.done = !todo.done;
  }

  function removeTodo(id: string) {
    const index = todos.findIndex((item) => item.id === id);
    if (index !== -1) todos.splice(index, 1);
  }

  const done = computed(() => todos.filter((todo) => todo.done).length);
  const remaining = computed(() => todos.length - done.value);

  return { todos, addTodo, toggleTodo, removeTodo, done, remaining };
}
