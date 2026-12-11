import { storeToRefs } from "pinia";
import { useTodoStore } from "#store/todoStore.ts";

export type { Todo } from "#store/todoStore.ts";

export function useTodos() {
  const store = useTodoStore();
  const { todos, done, remaining } = storeToRefs(store);

  return {
    todos,
    done,
    remaining,
    addTodo: store.addTodo,
    toggleTodo: store.toggleTodo,
    removeTodo: store.removeTodo,
  };
}
