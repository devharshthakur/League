import { useState, type SubmitEvent } from "react";
import { TodoItem } from "#components/TodoItem.tsx";
import { useTodos } from "#hooks/useTodos.ts";

export default function HomePage() {
  const { todos, addTodo, toggleTodo, removeTodo } = useTodos();
  const [draft, setDraft] = useState("");
  const done = todos.filter((todo) => todo.done).length;
  const remaining = todos.length - done;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    addTodo(draft);
    setDraft("");
  }

  return (
    <section>
      <h1 className="text-2xl font-bold">Todos</h1>
      <p className="mt-1 text-sm text-slate-400">
        Add, complete, and remove tasks. State is shared with the About page.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What needs doing?"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-slate-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          Add
        </button>
      </form>

      {todos.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No todos yet.</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onRemove={removeTodo} />
          ))}
        </ul>
      )}

      <p className="mt-6 text-sm text-slate-400">
        {remaining} remaining · {done} done
      </p>
    </section>
  );
}
