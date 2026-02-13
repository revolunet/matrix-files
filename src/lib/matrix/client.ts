import * as sdk from "matrix-js-sdk";
import type { StoredSession } from "./types";

const STORAGE_KEY = "matrix-files-session";

export function getStoredSession(): StoredSession | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function storeSession(session: StoredSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function createMatrixClient(session: StoredSession): sdk.MatrixClient {
  return sdk.createClient({
    baseUrl: session.homeserverUrl,
    accessToken: session.accessToken,
    userId: session.userId,
    deviceId: session.deviceId,
  });
}

export async function loginWithPassword(
  homeserverUrl: string,
  username: string,
  password: string,
): Promise<{ client: sdk.MatrixClient; session: StoredSession }> {
  const tempClient = sdk.createClient({ baseUrl: homeserverUrl });
  const response = await tempClient.login("m.login.password", {
    user: username,
    password,
  });
  const session: StoredSession = {
    homeserverUrl,
    userId: response.user_id,
    accessToken: response.access_token!,
    deviceId: response.device_id!,
  };
  storeSession(session);
  const client = createMatrixClient(session);
  return { client, session };
}

export async function restoreSession(): Promise<{
  client: sdk.MatrixClient;
  session: StoredSession;
} | null> {
  const session = getStoredSession();
  if (!session) return null;
  const client = createMatrixClient(session);
  try {
    await client.whoami();
    return { client, session };
  } catch (err: unknown) {
    const error = err as { httpStatus?: number };
    if (error.httpStatus === 401) {
      clearSession();
      return null;
    }
    throw err;
  }
}

export async function registerAccount(
  homeserverUrl: string,
  username: string,
  password: string,
): Promise<{ client: sdk.MatrixClient; session: StoredSession }> {
  const tempClient = sdk.createClient({ baseUrl: homeserverUrl });
  let response;
  try {
    response = await tempClient.registerRequest({
      username,
      password,
      initial_device_display_name: "matrix-files",
    });
  } catch (err: unknown) {
    const uiaError = err as {
      httpStatus?: number;
      data?: { session?: string; flows?: Array<{ stages: string[] }> };
    };
    // Handle User-Interactive Auth: retry with m.login.dummy if server requires it
    if (uiaError.httpStatus === 401 && uiaError.data?.session) {
      response = await tempClient.registerRequest({
        username,
        password,
        initial_device_display_name: "matrix-files",
        auth: { type: "m.login.dummy", session: uiaError.data.session },
      });
    } else {
      throw err;
    }
  }
  const session: StoredSession = {
    homeserverUrl,
    userId: response.user_id,
    accessToken: response.access_token!,
    deviceId: response.device_id!,
  };
  storeSession(session);
  const client = createMatrixClient(session);
  return { client, session };
}

export function logout(client: sdk.MatrixClient): void {
  client.stopClient();
  clearSession();
}
