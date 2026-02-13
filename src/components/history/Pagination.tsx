import Button from "../common/Button";
import Spinner from "../common/Spinner";

interface PaginationProps {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
}

export default function Pagination({
  hasMore,
  isLoading,
  onLoadMore,
}: PaginationProps) {
  if (!hasMore) return null;

  return (
    <div className="mt-4 flex justify-center">
      <Button
        variant="outline"
        size="sm"
        onClick={onLoadMore}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            Loading...
          </>
        ) : (
          "Load more"
        )}
      </Button>
    </div>
  );
}
