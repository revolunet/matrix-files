import type { UploadProgress as UploadProgressType } from "../../lib/matrix/types";

interface UploadProgressProps {
  progress: UploadProgressType;
  fileName: string;
}

export default function UploadProgress({
  progress,
  fileName,
}: UploadProgressProps) {
  const percent =
    progress.total > 0
      ? Math.round((progress.loaded / progress.total) * 100)
      : 0;

  return (
    <div className="rounded-lg border border-border bg-white p-4">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="truncate text-gray-700">{fileName}</span>
        <span className="ml-2 text-muted">{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
