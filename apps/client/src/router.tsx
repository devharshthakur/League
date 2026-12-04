import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import SignUpPage from "./pages/signUpPage.tsx";
import LogInPage from "./pages/loginPage.tsx";
import Dashboard from "./pages/dashboard.tsx";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LogInPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
