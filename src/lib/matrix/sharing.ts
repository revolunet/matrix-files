import { type MatrixClient, Direction, EventType, MsgType } from "matrix-js-sdk";
import type { FileRoomMember } from "./types";

export async function inviteUser(
  client: MatrixClient,
  roomId: string,
  userId: string,
  message?: string,
): Promise<void> {
  if (message) {
    await client.sendEvent(roomId, EventType.RoomMessage, {
      msgtype: MsgType.Text,
      body: message,
    });
  }
  await client.invite(roomId, userId);
}

export async function kickUser(
  client: MatrixClient,
  roomId: string,
  userId: string,
): Promise<void> {
  await client.kick(roomId, userId, "Access revoked");
}

export async function getFileRoomMembers(
  client: MatrixClient,
  roomId: string,
  excludeUserId: string,
): Promise<FileRoomMember[]> {
  const room = client.getRoom(roomId);
  if (room) {
    const allMembers = room.getJoinedMembers();
    return allMembers
      .filter((m) => m.userId !== excludeUserId)
      .map((m) => ({
        userId: m.userId,
        membership: "join" as const,
        displayName: m.name,
      }));
  }

  // Room not in local store; fetch from server
  const members = await client.getJoinedRoomMembers(roomId);
  return Object.entries(members.joined ?? {})
    .filter(([uid]) => uid !== excludeUserId)
    .map(([uid, info]) => ({
      userId: uid,
      membership: "join" as const,
      displayName: (info as { display_name?: string })?.display_name,
    }));
}

export async function getShareMessage(
  client: MatrixClient,
  roomId: string,
): Promise<string | null> {
  const messagesResponse = await client.createMessagesRequest(
    roomId,
    null,
    50,
    Direction.Backward,
  );
  const events = messagesResponse.chunk ?? [];
  const textEvent = events.find(
    (ev) =>
      ev.type === "m.room.message" &&
      ev.content?.msgtype === "m.text",
  );
  return (textEvent?.content?.body as string) ?? null;
}
