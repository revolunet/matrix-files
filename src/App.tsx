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
    </div>
  );
}
