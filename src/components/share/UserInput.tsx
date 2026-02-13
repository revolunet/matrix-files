import { useState } from "react";
import Button from "../common/Button";

interface UserInputProps {
  onInvite: (userId: string) => Promise<void>;
  disabled?: boolean;
}

const MATRIX_USER_REGEX = /^@[a-zA-Z0-9._=\-/]+:[a-zA-Z0-9.\-]+$/;

export default function UserInput({ onInvite, disabled }: UserInputProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    setError(null);

    if (!MATRIX_USER_REGEX.test(trimmed)) {
      setError("Invalid format. Use @user:server.com");
      return;
    }

    setLoading(true);
    try {
      await onInvite(trimmed);
      setValue("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to invite user";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-2">
      <div className="flex-1">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="@user:server.com"
          disabled={disabled || loading}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
      <Button
        type="submit"
        size="sm"
        disabled={disabled || loading || !value.trim()}
      >
        Invite
      </Button>
    </form>
  );
}
