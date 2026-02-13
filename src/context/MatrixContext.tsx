import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { MatrixClient } from "matrix-js-sdk";
import type { StoredSession } from "../lib/matrix/types";
import {
  restoreSession,
  loginWithPassword as doLogin,
  registerAccount as doRegister,
  logout as doLogout,
  clearSession,
} from "../lib/matrix/client";

interface MatrixContextValue {
  client: MatrixClient | null;
  session: StoredSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (
    homeserverUrl: string,
    username: string,
    password: string,
  ) => Promise<void>;
  register: (
    homeserverUrl: string,
    username: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
  error: string | null;
}

const MatrixContext = createContext<MatrixContextValue | null>(null);

export function MatrixProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<MatrixClient | null>(null);
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    restoreSession()
      .then((result) => {
        if (result) {
          setClient(result.client);
          setSession(result.session);
        }
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(
    async (homeserverUrl: string, username: string, password: string) => {
      setError(null);
      try {
        const result = await doLogin(homeserverUrl, username, password);
        setClient(result.client);
        setSession(result.session);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Login failed";
        setError(message);
        throw err;
      }
    },
    [],
  );

  const register = useCallback(
    async (homeserverUrl: string, username: string, password: string) => {
      setError(null);
      try {
        const result = await doRegister(homeserverUrl, username, password);
        setClient(result.client);
        setSession(result.session);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Registration failed";
        setError(message);
        throw err;
      }
    },
    [],
  );

  const logout = useCallback(() => {
    if (client) doLogout(client);
    setClient(null);
    setSession(null);
  }, [client]);

  return (
    <MatrixContext.Provider
      value={{
        client,
        session,
        isLoading,
        isAuthenticated: !!client && !!session,
        login,
        register,
        logout,
        error,
      }}
    >
      {children}
    </MatrixContext.Provider>
  );
}

export function useMatrixContext(): MatrixContextValue {
  const ctx = useContext(MatrixContext);
  if (!ctx)
    throw new Error("useMatrixContext must be used within MatrixProvider");
  return ctx;
}
