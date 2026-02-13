# matrix-files

Secure file sharing web app built on the [Matrix](https://matrix.org) protocol.

Upload a file, get a share link, and control access by inviting Matrix users — all from a single static page.

👉 demo : https://revolunet.github.io/matrix-files

## Features

- **Drag & drop** file upload with progress bar
- **Share links** — each uploaded file gets a unique `/share/xxx` URL
- **Access control** — invite/revoke Matrix users per file
- **Invite messages** — attach a note when sharing with a user
- **Account creation** — create a Matrix account directly from the app
- **File history** — browse, reshare, or delete your uploads (paginated)
- **Federation** — works across Matrix homeservers

## Tech stack

- React 19, TypeScript, Tailwind CSS 4
- Vite 7
- [matrix-js-sdk](https://github.com/nickcis/matrix-js-sdk) for all Matrix interactions
- Fully static — no backend required

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173, sign in with your Matrix account (or create one), and start sharing files.

## How it works

- Each user gets a private "uploads index" room (`#matrix-files-uploads-<userId>:server`)
- Each upload creates a dedicated room (`#matrix-files-share-<uuid>:server`) containing the file
- Sharing = inviting Matrix users to the file room; revoking = kicking them
- Share links resolve the room alias, check membership, and trigger a download
