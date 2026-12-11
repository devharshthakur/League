import { useState, type SubmitEvent } from "react";
import { TodoItem } from "#components/TodoItem.tsx";
import { useTodos } from "#hooks/useTodos.ts";

export default function HomePage() {
  const { todos, addTodo, toggleTodo, removeTodo } = useTodos();
  const [draft, setDraft] = useState("");
  const done = todos.filter((todo) => todo.done).length;
  const remaining = todos.length - done;

  const stats = [
    { label: "Total", value: todos.length },
    { label: "Done", value: done },
    { label: "Remaining", value: remaining },
  ];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    addTodo(draft);
    setDraft("");
  }

  return (
    <section className="w-full max-w-xl text-center">
      <h1 className="text-2xl font-bold">Todos</h1>
      <p className="mt-1 text-sm text-neutral-400">Add, complete, and remove tasks.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What needs doing?"
          className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-left text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-neutral-100 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-300"
        >
          Add
        </button>
      </form>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            <dt className="text-xs tracking-wide text-neutral-500 uppercase">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-bold">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {todos.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">No todos yet.</p>
      ) : (
        <ul className="mt-6 space-y-2 text-left">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onRemove={removeTodo} />
          ))}
        </ul>
      )}
    </section>
  );
}
