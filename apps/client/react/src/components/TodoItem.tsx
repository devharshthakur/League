import type { Todo } from "#store/todo-context.ts";

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
};

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        className="size-4 accent-emerald-500"
      />
      <span className={todo.done ? "text-slate-500 line-through" : "text-slate-100"}>
        {todo.text}
      </span>
      <button
        type="button"
        onClick={() => onRemove(todo.id)}
        className="ml-auto text-sm text-slate-500 transition hover:text-red-400"
      >
        Remove
      </button>
    </li>
  );
}
