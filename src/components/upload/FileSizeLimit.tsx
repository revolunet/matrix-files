function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

export default function FileSizeLimit({ maxSize }: { maxSize: number }) {
  return (
    <p className="text-xs text-muted">
      Max file size: {formatBytes(maxSize)}
    </p>
  );
}
