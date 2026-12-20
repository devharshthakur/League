import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import SignUpPage from "@/pages/SignUpPage.tsx";
import LogInPage from "@/pages/LoginPage.tsx";
import Dashboard from "@/pages/DashboardPage.tsx";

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
