import { useEffect, useState } from "react";
import type { UploadIndexEntry } from "../../lib/matrix/types";
import { useFileRoom } from "../../hooks/useFileRoom";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";
import ShareLinkDisplay from "./ShareLinkDisplay";
import UserInput from "./UserInput";
import UserChip from "./UserChip";

interface ShareModalProps {
  entry: UploadIndexEntry;
  onClose: () => void;
}

export default function ShareModal({ entry, onClose }: ShareModalProps) {
  const { members, isLoading, refreshMembers, invite, kick } = useFileRoom(
    entry.fileRoomId,
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    refreshMembers();
  }, [refreshMembers]);

  const handleInvite = async (userId: string) => {
    await invite(userId, message.trim() || undefined);
  };

  return (
    <Modal open title={`Share: ${entry.fileName}`} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Share link
          </label>
          <ShareLinkDisplay shareId={entry.shareId} />
          <p className="mt-1 text-xs text-muted">
            Only invited users can access this link.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Message for invited users
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Add a note for the recipient..."
            rows={2}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Invite user
          </label>
          <UserInput onInvite={handleInvite} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Shared with
          </label>
          {isLoading ? (
            <Spinner />
          ) : members.length === 0 ? (
            <p className="text-sm text-muted">
              Not shared with anyone yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {members.map((m) => (
                <UserChip
                  key={m.userId}
                  userId={m.userId}
                  displayName={m.displayName}
                  onRemove={kick}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
