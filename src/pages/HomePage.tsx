import { useState, useEffect } from "react";
import { useMatrixContext } from "../context/MatrixContext";
import { useUploads } from "../hooks/useUploads";
import {
  getMaxUploadSize,
  uploadFile,
  sendFileMessage,
} from "../lib/matrix/files";
import { createFileRoom, logUploadToIndex } from "../lib/matrix/rooms";
import type { UploadIndexEntry, UploadProgress } from "../lib/matrix/types";
import DropZone from "../components/upload/DropZone";
import UploadProgressBar from "../components/upload/UploadProgress";
import FileList from "../components/history/FileList";
import Pagination from "../components/history/Pagination";
import ShareModal from "../components/share/ShareModal";
import Toast from "../components/common/Toast";

export default function HomePage() {
  const { client, session } = useMatrixContext();
  const {
    uploadsRoomId,
    entries,
    isLoading,
    hasMore,
    loadMore,
    removeEntry,
    addEntry,
  } = useUploads();

  const [maxSize, setMaxSize] = useState(50 * 1024 * 1024);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(
    null,
  );
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [shareTarget, setShareTarget] = useState<UploadIndexEntry | null>(
    null,
  );
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  useEffect(() => {
    if (client) {
      getMaxUploadSize(client).then(setMaxSize);
    }
  }, [client]);

  const handleFileSelected = async (file: File) => {
    if (!client || !session || !uploadsRoomId) return;
    setIsUploading(true);
    setUploadingFileName(file.name);
    setUploadProgress({ loaded: 0, total: file.size });

    try {
      const serverName = session.userId.split(":").slice(1).join(":");

      const { roomId, shareId } = await createFileRoom(
        client,
        serverName,
        file.name,
      );

      const mxcUri = await uploadFile(client, file, setUploadProgress);

      const fileEventId = await sendFileMessage(client, roomId, mxcUri, file);

      const entry: Omit<UploadIndexEntry, "eventId"> = {
        fileRoomId: roomId,
        fileEventId,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        uploadedAt: Date.now(),
        shareId,
      };
      const indexEventId = await logUploadToIndex(
        client,
        uploadsRoomId,
        entry,
      );

      const fullEntry = { ...entry, eventId: indexEventId };
      addEntry(fullEntry);
      setShareTarget(fullEntry);
      setToast({ message: "File uploaded successfully!", type: "success" });
    } catch (err) {
      console.error("Upload failed:", err);
      setToast({
        message: `Upload failed: ${err instanceof Error ? err.message : "Unknown error"}`,
        type: "error",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      setUploadingFileName(null);
    }
  };

  const handleDelete = async (entry: UploadIndexEntry) => {
    try {
      await removeEntry(entry);
      setToast({ message: "File deleted", type: "success" });
    } catch {
      setToast({ message: "Failed to delete file", type: "error" });
    }
  };

  return (
    <div className="space-y-6">
      {isUploading && uploadProgress && uploadingFileName ? (
        <UploadProgressBar
          progress={uploadProgress}
          fileName={uploadingFileName}
        />
      ) : (
        <DropZone
          onFileSelected={handleFileSelected}
          maxSize={maxSize}
          disabled={!uploadsRoomId}
        />
      )}

      <div>
        <h2 className="mb-3 text-sm font-medium text-gray-700">
          Your files
        </h2>
        <FileList
          entries={entries}
          onShare={setShareTarget}
          onDelete={handleDelete}
        />
        <Pagination
          hasMore={hasMore}
          isLoading={isLoading}
          onLoadMore={loadMore}
        />
      </div>

      {shareTarget && (
        <ShareModal
          entry={shareTarget}
          onClose={() => setShareTarget(null)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
