import { type MatrixClient, EventType, Direction, MsgType } from "matrix-js-sdk";
import type { UploadProgress } from "./types";

export async function getMaxUploadSize(
  client: MatrixClient,
): Promise<number> {
  try {
    const config = await client.getMediaConfig();
    return (
      (config as Record<string, unknown>)["m.upload.size"] as number ??
      50 * 1024 * 1024
    );
  } catch {
    return 50 * 1024 * 1024;
  }
}

export async function uploadFile(
  client: MatrixClient,
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<string> {
  const response = await client.uploadContent(file, {
    name: file.name,
    type: file.type,
    progressHandler: onProgress
      ? (ev: { loaded: number; total: number }) => {
          onProgress({ loaded: ev.loaded, total: ev.total });
        }
      : undefined,
  });
  return response.content_uri;
}

export async function sendFileMessage(
  client: MatrixClient,
  roomId: string,
  mxcUri: string,
  file: File,
): Promise<string> {
  const response = await client.sendEvent(roomId, EventType.RoomMessage, {
    msgtype: MsgType.File,
    body: file.name,
    url: mxcUri,
    info: {
      mimetype: file.type,
      size: file.size,
    },
  });
  return response.event_id;
}

export async function getFileDownloadUrl(
  client: MatrixClient,
  roomId: string,
): Promise<{ url: string; fileName: string } | null> {
  const messagesResponse = await client.createMessagesRequest(
    roomId,
    null,
    50,
    Direction.Backward,
  );
  const events = messagesResponse.chunk ?? [];
  const fileEvent = events.find(
    (ev) =>
      ev.type === "m.room.message" &&
      ev.content?.msgtype === "m.file",
  );
  if (!fileEvent) return null;

  const mxcUri = fileEvent.content.url as string;
  const fileName = fileEvent.content.body as string;
  const httpUrl = client.mxcUrlToHttp(mxcUri);
  if (!httpUrl) return null;

  return { url: httpUrl, fileName };
}

export function triggerDownload(url: string, fileName: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
