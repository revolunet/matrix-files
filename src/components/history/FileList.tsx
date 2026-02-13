import type { UploadIndexEntry } from "../../lib/matrix/types";
import FileCard from "./FileCard";

interface FileListProps {
  entries: UploadIndexEntry[];
  onShare: (entry: UploadIndexEntry) => void;
  onDelete: (entry: UploadIndexEntry) => void;
}

export default function FileList({
  entries,
  onShare,
  onDelete,
}: FileListProps) {
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted">
        No files uploaded yet. Drop a file above to get started.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <FileCard
          key={entry.eventId}
          entry={entry}
          onShare={onShare}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
