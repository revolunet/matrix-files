import { useState } from "react";
import { Link } from "react-router";
import type { UploadIndexEntry } from "../../lib/matrix/types";
import Button from "../common/Button";

interface FileCardProps {
  entry: UploadIndexEntry;
  onShare: (entry: UploadIndexEntry) => void;
  onDelete: (entry: UploadIndexEntry) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function FileCard({
  entry,
  onShare,
  onDelete,
}: FileCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-white px-4 py-3">
      <div className="min-w-0 flex-1">
        <Link
          to={`/share/${entry.shareId}`}
          className="block truncate text-sm font-medium text-primary hover:underline"
        >
          {entry.fileName}
        </Link>
        <p className="text-xs text-muted">
          {formatBytes(entry.fileSize)} &middot; {formatDate(entry.uploadedAt)}
        </p>
      </div>
      <div className="ml-4 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => onShare(entry)}>
          Share
        </Button>
        {confirmDelete ? (
          <>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                onDelete(entry);
                setConfirmDelete(false);
              }}
            >
              Confirm
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmDelete(true)}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}
