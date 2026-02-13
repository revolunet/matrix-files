import { useState, useEffect } from "react";
import { useMatrixContext } from "../context/MatrixContext";
import { resolveShareId } from "../lib/matrix/rooms";
import { getFileDownloadUrl, triggerDownload } from "../lib/matrix/files";
import { getShareMessage } from "../lib/matrix/sharing";

export type ShareLinkState =
  | { status: "loading" }
  | { status: "need_auth" }
  | { status: "downloading"; fileName: string; shareMessage?: string | null }
  | { status: "access_denied" }
  | { status: "not_found" }
  | { status: "error"; message: string };

export function useShareLink(shareId: string) {
  const { client, session, isLoading: isAuthLoading } = useMatrixContext();
  const [state, setState] = useState<ShareLinkState>({ status: "loading" });

  useEffect(() => {
    if (isAuthLoading) return;

    if (!client || !session) {
      setState({ status: "need_auth" });
      return;
    }

    const serverName = session.userId.split(":").slice(1).join(":");

    (async () => {
      setState({ status: "loading" });
      try {
        const roomId = await resolveShareId(client, shareId, serverName);

        const room = client.getRoom(roomId);
        if (!room) {
          try {
            await client.joinRoom(roomId);
          } catch {
            setState({ status: "access_denied" });
            return;
          }
        }

        const fileInfo = await getFileDownloadUrl(client, roomId);
        if (!fileInfo) {
          setState({ status: "not_found" });
          return;
        }

        const shareMessage = await getShareMessage(client, roomId);
        setState({ status: "downloading", fileName: fileInfo.fileName, shareMessage });
        triggerDownload(fileInfo.url, fileInfo.fileName);
      } catch (err: unknown) {
        const error = err as { errcode?: string; httpStatus?: number; message?: string };
        if (error.errcode === "M_NOT_FOUND") {
          setState({ status: "not_found" });
        } else if (error.httpStatus === 403) {
          setState({ status: "access_denied" });
        } else {
          setState({
            status: "error",
            message: error.message ?? "Unknown error",
          });
        }
      }
    })();
  }, [client, session, isAuthLoading, shareId]);

  return state;
}
