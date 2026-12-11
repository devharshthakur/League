import { create } from "zustand";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

type TodoState = {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
};

export const useTodoStore = create<TodoState>()((set) => ({
  todos: [],
  addTodo: (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    set((state) => ({
      todos: [...state.todos, { id: crypto.randomUUID(), text: trimmed, done: false }],
    }));
  },
  toggleTodo: (id) =>
    set((state) => ({
      todos: state.todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    })),
  removeTodo: (id) => set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) })),
}));
