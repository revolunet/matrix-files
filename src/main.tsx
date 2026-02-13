import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { MatrixProvider } from "./context/MatrixContext";
import App from "./App";
import HomePage from "./pages/HomePage";
import SharePage from "./pages/SharePage";
import "./index.css";

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <App />,
      children: [
        { index: true, element: <HomePage /> },
        { path: "share/:id", element: <SharePage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MatrixProvider>
      <RouterProvider router={router} />
    </MatrixProvider>
  </StrictMode>,
);
