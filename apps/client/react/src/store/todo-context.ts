import { createContext } from "react";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export type TodoContextValue = {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
};

export const TodoContext = createContext<TodoContextValue | null>(null);
