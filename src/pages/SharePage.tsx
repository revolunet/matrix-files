import { useParams } from "react-router";
import { useShareLink } from "../hooks/useShareLink";
import { useAuth } from "../hooks/useAuth";
import LoginModal from "../components/auth/LoginModal";
import Spinner from "../components/common/Spinner";

export default function SharePage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const state = useShareLink(id!);

  if (state.status === "need_auth") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-gray-600">
            Sign in to download this file.
          </p>
          {!isAuthenticated && (
            <LoginModal
              open
              onSuccess={() => window.location.reload()}
            />
          )}
        </div>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
        <p className="ml-3 text-muted">Resolving file...</p>
      </div>
    );
  }

  if (state.status === "downloading") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <p className="text-lg text-gray-900">
          Downloading <strong>{state.fileName}</strong>...
        </p>
        {state.shareMessage && (
          <p className="mt-3 max-w-md rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700 italic">
            &ldquo;{state.shareMessage}&rdquo;
          </p>
        )}
        <p className="mt-2 text-sm text-muted">
          If the download doesn't start, check your browser settings.
        </p>
      </div>
    );
  }

  if (state.status === "access_denied") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <h1 className="text-2xl font-semibold text-danger">Access Denied</h1>
        <p className="mt-2 text-muted">
          You don't have permission to access this file.
        </p>
      </div>
    );
  }

  if (state.status === "not_found") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <h1 className="text-2xl font-semibold text-gray-900">
          File Not Found
        </h1>
        <p className="mt-2 text-muted">
          This share link is invalid or the file has been deleted.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <h1 className="text-2xl font-semibold text-danger">Error</h1>
      <p className="mt-2 text-muted">{state.message}</p>
    </div>
  );
}
