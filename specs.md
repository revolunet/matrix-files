# matrix-files

Static web app for secure file sharing based on the matrix protocol

## Requirements

- single-page, static, react, tailwind
- users and files management based on the matrix protocol and matrix-js-sdk
- user authentification: use matrix auth
- homepage:
  - drop a file (drag-and-drop + file picker button for mobile), get a share modal
  - history: all uploaded files, edit share settings in the share modal
  - history is paginated (the uploads index room can grow large)
- share modal:
  - update users (invite/kick Matrix user IDs from the file room), generates Authenticated link
  - optional message textarea: adds a note sent as the invite reason when inviting users
- urls: /share/xxx share link that brings you to a direct download. xxx is a unique id that can identify the download.
- style: minimalistic and friendly
- each uploaded file is listed as history, share setting can be updated and the file can be deleted
- file names in the history are clickable links to the share page (`/share/xxx`)
- display file size limit from the homeserver before upload (typically 50-100MB)

### authentification

when the user opens the page, if they have never been connected, show a modal to login or create an account on an editable matrix server with defaults (e.g. `matrix.org`). store credentials in localStorage.

- the auth modal supports two modes: **Sign in** and **Create account**, toggled via a link at the bottom
- registration uses the Matrix `/register` endpoint with User-Interactive Auth (`m.login.dummy`) support
- after successful registration the user is automatically logged in

### matrix concepts

- each user has a dedicated "uploads" private room, found or created by conventional alias: `#matrix-files-uploads-<userId>:server`
- each upload creates a new room with a room alias `#matrix-files-share-<uuid>:server`
- the file is sent as an `m.room.message` event with `msgtype: m.file` in that room
- each new upload room is logged into the user's uploads room (message with room ID + event ID + filename + size)
- sharing = inviting Matrix users to the file room; revoking = kicking them
- if user deletes an uploaded file from its history, the room is destroyed and the index entry is redacted

### share link resolution (`/share/xxx`)

1. user opens `/share/xxx`
2. app resolves `xxx` to a room via the alias `#matrix-files-share-xxx:server`
3. if not authenticated → show login modal, then resume
4. if user is a member of the room → fetch the `m.file` event → trigger download
5. if user is not a member → show "access denied"

### constraints and edge cases

- room creation is idempotent: on login, find existing uploads room by alias before creating
- file deletion redacts the index event in the uploads room and attempts to forget/leave the file room
- federation: recipients on different homeservers receive invites cross-server
- handle upload interruptions gracefully: show progress bar and allow retry on failure
- expired or invalid sessions: detect 401 responses and prompt re-login
