import { useTodos } from "#hooks/useTodos.ts";

export default function AboutPage() {
  const { todos } = useTodos();
  const done = todos.filter((todo) => todo.done).length;

  const stats = [
    { label: "Total", value: todos.length },
    { label: "Done", value: done },
    { label: "Remaining", value: todos.length - done },
  ];

  return (
    <section>
      <h1 className="text-2xl font-bold">About</h1>
      <p className="mt-1 text-sm text-slate-400">
        The todo state lives in a React context, so every route reads the same list.
      </p>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <dt className="text-xs tracking-wide text-slate-500 uppercase">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-bold">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
