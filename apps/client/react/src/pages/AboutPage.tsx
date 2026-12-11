export default function AboutPage() {
  return (
    <section>
      <h1 className="text-2xl font-bold">About</h1>
      <p className="mt-1 text-sm text-neutral-400">
        League Todos is a small demo todo app built with React, Vite, and Tailwind CSS.
      </p>
      <p className="mt-4 text-sm text-neutral-400">
        You can add tasks from the Todos page, mark them complete with the checkbox, and remove
        them when you are done. The list is kept in memory for the session and shared across
        pages, so navigating away and back keeps your todos.
      </p>
      <p className="mt-4 text-sm text-neutral-400">
        The Todos page also shows how many tasks are total, done, and remaining.
      </p>
    </section>
  );
}
