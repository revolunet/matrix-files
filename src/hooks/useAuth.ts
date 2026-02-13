import { useMatrixContext } from "../context/MatrixContext";

export function useAuth() {
  const { isAuthenticated, isLoading, session, login, register, logout, error } =
    useMatrixContext();
  return {
    isAuthenticated,
    isLoading,
    userId: session?.userId ?? null,
    homeserverUrl: session?.homeserverUrl ?? null,
    serverName: session
      ? session.userId.split(":").slice(1).join(":")
      : null,
    login,
    register,
    logout,
    error,
  };
}
