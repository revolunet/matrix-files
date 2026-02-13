import { useAuth } from "../../hooks/useAuth";
import Button from "../common/Button";

export default function Header() {
  const { isAuthenticated, userId, logout } = useAuth();

  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <a href="/matrix-files" className="text-lg font-semibold text-gray-900">
          matrix-files
        </a>
        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">{userId}</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              Sign out
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
