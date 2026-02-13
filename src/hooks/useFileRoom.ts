import { useState, useCallback } from "react";
import { useMatrixContext } from "../context/MatrixContext";
import {
  inviteUser,
  kickUser,
  getFileRoomMembers,
} from "../lib/matrix/sharing";
import type { FileRoomMember } from "../lib/matrix/types";

export function useFileRoom(roomId: string | null) {
  const { client, session } = useMatrixContext();
  const [members, setMembers] = useState<FileRoomMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshMembers = useCallback(async () => {
    if (!client || !roomId || !session) return;
    setIsLoading(true);
    try {
      const m = await getFileRoomMembers(client, roomId, session.userId);
      setMembers(m);
    } finally {
      setIsLoading(false);
    }
  }, [client, roomId, session]);

  const invite = useCallback(
    async (userId: string, reason?: string) => {
      if (!client || !roomId) return;
      await inviteUser(client, roomId, userId, reason);
      await refreshMembers();
    },
    [client, roomId, refreshMembers],
  );

  const kick = useCallback(
    async (userId: string) => {
      if (!client || !roomId) return;
      await kickUser(client, roomId, userId);
      await refreshMembers();
    },
    [client, roomId, refreshMembers],
  );

  return { members, isLoading, refreshMembers, invite, kick };
}
