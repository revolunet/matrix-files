import { type MatrixClient, Visibility, Preset, EventType, MsgType } from "matrix-js-sdk";
import { v4 as uuidv4 } from "uuid";
import type { UploadIndexEntry } from "./types";

export function getUploadsRoomAlias(
  userId: string,
  serverName: string,
): string {
  const localpart = userId.replace(/^@/, "").replace(/:/g, "_");
  return `#matrix-files-uploads-${localpart}:${serverName}`;
}

export async function ensureUploadsRoom(
  client: MatrixClient,
  userId: string,
  serverName: string,
): Promise<string> {
  const alias = getUploadsRoomAlias(userId, serverName);
  try {
    const resolved = await client.getRoomIdForAlias(alias);
    return resolved.room_id;
  } catch {
    const aliasLocalpart = alias.slice(1, alias.indexOf(":"));
    const result = await client.createRoom({
      name: "matrix-files uploads",
      room_alias_name: aliasLocalpart,
      visibility: Visibility.Private,
      preset: Preset.PrivateChat,
      topic: "Index of files uploaded via matrix-files",
    });
    return result.room_id;
  }
}

export async function createFileRoom(
  client: MatrixClient,
  _serverName: string,
  fileName: string,
): Promise<{ roomId: string; shareId: string }> {
  const shareId = uuidv4();
  const aliasLocalpart = `matrix-files-share-${shareId}`;
  const result = await client.createRoom({
    name: `File: ${fileName}`,
    room_alias_name: aliasLocalpart,
    visibility: Visibility.Private,
    preset: Preset.PrivateChat,
    topic: `Shared file: ${fileName}`,
  });
  return { roomId: result.room_id, shareId };
}

export async function resolveShareId(
  client: MatrixClient,
  shareId: string,
  serverName: string,
): Promise<string> {
  const alias = `#matrix-files-share-${shareId}:${serverName}`;
  const resolved = await client.getRoomIdForAlias(alias);
  return resolved.room_id;
}

export async function logUploadToIndex(
  client: MatrixClient,
  uploadsRoomId: string,
  entry: Omit<UploadIndexEntry, "eventId">,
): Promise<string> {
  const content = {
    msgtype: MsgType.Text,
    body: `Uploaded: ${entry.fileName}`,
    "dev.matrix_files.upload_index": {
      fileRoomId: entry.fileRoomId,
      fileEventId: entry.fileEventId,
      fileName: entry.fileName,
      fileSize: entry.fileSize,
      mimeType: entry.mimeType,
      uploadedAt: entry.uploadedAt,
      shareId: entry.shareId,
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await (client.sendEvent as any)(
    uploadsRoomId,
    EventType.RoomMessage,
    content,
  );
  return response.event_id;
}

export async function deleteFile(
  client: MatrixClient,
  uploadsRoomId: string,
  indexEventId: string,
  fileRoomId: string,
): Promise<void> {
  await client.redactEvent(uploadsRoomId, indexEventId);
  try {
    await client.leave(fileRoomId);
    await client.forget(fileRoomId);
  } catch {
    // Room may already be left/forgotten
  }
}
