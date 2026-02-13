export interface StoredSession {
  homeserverUrl: string;
  userId: string;
  accessToken: string;
  deviceId: string;
}

export interface UploadIndexEntry {
  eventId: string;
  fileRoomId: string;
  fileEventId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: number;
  shareId: string;
}

export interface FileRoomMember {
  userId: string;
  membership: "join" | "invite" | "leave" | "ban";
  displayName?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
}
