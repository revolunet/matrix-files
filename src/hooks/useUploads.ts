import { useState, useEffect, useCallback } from "react";
import { Direction } from "matrix-js-sdk";
import { useMatrixContext } from "../context/MatrixContext";
import {
  ensureUploadsRoom,
  deleteFile,
} from "../lib/matrix/rooms";
import type { UploadIndexEntry } from "../lib/matrix/types";

const PAGE_SIZE = 20;

export function useUploads() {
  const { client, session } = useMatrixContext();
  const [uploadsRoomId, setUploadsRoomId] = useState<string | null>(null);
  const [entries, setEntries] = useState<UploadIndexEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [paginationToken, setPaginationToken] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (!client || !session) return;
    const serverName = session.userId.split(":").slice(1).join(":");
    ensureUploadsRoom(client, session.userId, serverName)
      .then(setUploadsRoomId)
      .catch(console.error);
  }, [client, session]);

  const loadPage = useCallback(
    async (fromToken: string | null = null) => {
      if (!client || !uploadsRoomId) return;
      setIsLoading(true);
      try {
        const response = await client.createMessagesRequest(
          uploadsRoomId,
          fromToken,
          PAGE_SIZE,
          Direction.Backward,
        );
        const newEntries: UploadIndexEntry[] = (response.chunk ?? [])
          .filter(
            (ev) =>
              ev.type === "m.room.message" &&
              ev.content?.["dev.matrix_files.upload_index"] &&
              !ev.unsigned?.redacted_because,
          )
          .map((ev) => {
            const idx = ev.content["dev.matrix_files.upload_index"] as Record<string, unknown>;
            return {
              eventId: ev.event_id,
              fileRoomId: idx.fileRoomId as string,
              fileEventId: idx.fileEventId as string,
              fileName: idx.fileName as string,
              fileSize: idx.fileSize as number,
              mimeType: idx.mimeType as string,
              uploadedAt: idx.uploadedAt as number,
              shareId: idx.shareId as string,
            };
          });

        setEntries((prev) =>
          fromToken ? [...prev, ...newEntries] : newEntries,
        );
        setPaginationToken(response.end ?? null);
        setHasMore(!!response.end && newEntries.length === PAGE_SIZE);
      } finally {
        setIsLoading(false);
      }
    },
    [client, uploadsRoomId],
  );

  useEffect(() => {
    if (uploadsRoomId) loadPage(null);
  }, [uploadsRoomId, loadPage]);

  const loadMore = useCallback(() => {
    if (hasMore && paginationToken) loadPage(paginationToken);
  }, [hasMore, paginationToken, loadPage]);

  const removeEntry = useCallback(
    async (entry: UploadIndexEntry) => {
      if (!client || !uploadsRoomId) return;
      await deleteFile(client, uploadsRoomId, entry.eventId, entry.fileRoomId);
      setEntries((prev) => prev.filter((e) => e.eventId !== entry.eventId));
    },
    [client, uploadsRoomId],
  );

  const addEntry = useCallback((entry: UploadIndexEntry) => {
    setEntries((prev) => [entry, ...prev]);
  }, []);

  return {
    uploadsRoomId,
    entries,
    isLoading,
    hasMore,
    loadMore,
    removeEntry,
    addEntry,
  };
}
