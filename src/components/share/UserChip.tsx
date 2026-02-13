interface UserChipProps {
  userId: string;
  displayName?: string;
  onRemove: (userId: string) => void;
}

export default function UserChip({
  userId,
  displayName,
  onRemove,
}: UserChipProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
      <span className="truncate" title={userId}>
        {displayName || userId}
      </span>
      <button
        onClick={() => onRemove(userId)}
        className="ml-1 text-gray-400 hover:text-danger"
        title="Remove access"
      >
        &times;
      </button>
    </span>
  );
}
