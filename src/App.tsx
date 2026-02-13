import { Outlet } from "react-router";
import { useAuth } from "./hooks/useAuth";
import Header from "./components/layout/Header";
import LoginModal from "./components/auth/LoginModal";
import PageContainer from "./components/layout/PageContainer";
import Spinner from "./components/common/Spinner";

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <PageContainer>
        <Outlet />
      </PageContainer>
      {!isAuthenticated && <LoginModal open />}
      <footer className="border-t border-border py-4 text-center text-xs text-muted">
        <a
          href="https://github.com/revolunet/matrix-files/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          revolunet/matrix-files
        </a>
        {" "}
        <span className="text-gray-400">({__COMMIT_SHA__})</span>
      </footer>
    </div>
  );
}
