import { BrowserRouter, NavLink, Outlet, Route, Routes } from "react-router";
import AboutPage from "../pages/AboutPage.tsx";
import HomePage from "../pages/HomePage.tsx";

function navClass({ isActive }: { isActive: boolean }) {
  return `rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-neutral-800 text-neutral-100" : "text-neutral-400 hover:text-neutral-100"
  }`;
}

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800">
        <nav className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <NavLink to="/" end className="text-lg font-bold">
            Todos
          </NavLink>
          <div className="flex gap-1">
            <NavLink to="/" end className={navClass}>
              Todos
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
          </div>
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-6 py-12">
        <Outlet />
      </main>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
