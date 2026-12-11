import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import { NavBar } from "#components/NavBar.tsx";
import AboutPage from "../pages/AboutPage.tsx";
import HomePage from "../pages/HomePage.tsx";

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <NavBar />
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
