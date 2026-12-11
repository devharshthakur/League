import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "#css/index.css";
import AppRouter from "#routes/AppRouter.tsx";
import { TodoProvider } from "#store/TodoProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TodoProvider>
      <AppRouter />
    </TodoProvider>
  </StrictMode>,
);
