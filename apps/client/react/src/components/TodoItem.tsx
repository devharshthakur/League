import type { Todo } from "#store/todo-context.ts";

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
};

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        className="size-4 accent-neutral-100"
      />
      <span className={todo.done ? "text-neutral-500 line-through" : "text-neutral-100"}>
        {todo.text}
      </span>
      <button
        type="button"
        onClick={() => onRemove(todo.id)}
        className="ml-auto text-sm text-neutral-500 transition hover:text-neutral-300"
      >
        Remove
      </button>
    </li>
  );
}
