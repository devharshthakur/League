import { useShallow } from "zustand/react/shallow";
import { useTodoStore } from "#store/todo-store.ts";

export function useTodos() {
  return useTodoStore(
    useShallow((state) => ({
      todos: state.todos,
      addTodo: state.addTodo,
      toggleTodo: state.toggleTodo,
      removeTodo: state.removeTodo,
    })),
  );
}
