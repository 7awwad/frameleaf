# Frameleaf

**V1** — A local creative chat for image and video requests. Use a starter prompt or write a brief, add an optional HTTPS image reference, answer clarification or approval prompts, view media inline and refine it in the same conversation. Reopen projects in this browser and check progress after refreshing.

**V2, in priority order**
1. Durable asset storage so a creator can return after a signed link expires.
2. Direct uploads so private images need no public URL.
3. Authenticated workspaces and quotas so teams can share work without sharing billing access.

[One-page product note](PRODUCT.md) · [Open the hosted preview](https://frameleaf-7awwad.vercel.app) · [Watch the three-minute walkthrough](https://frameleaf-7awwad.vercel.app/Frameleaf.mp4)

The public preview opens in Poster lab. Choose a scene and press Create, change its palette, then download a PNG. This mode uses deterministic Canvas drawing in your browser. It is separate from the AI pipeline. The hosted app does not collect keys or expose a funded endpoint. For the fal Agent workflow, use the local server below.

## Run locally

Use Node.js 24.2+ and npm. The local workflow requires a fal key with AGENT permission and available credit.

1. Run `npm ci` in the project directory.
2. Create a `.env` file next to [package.json](package.json) and add `FAL_KEY=your_key_here`. Replace the placeholder with your key and keep the file out of Git.
3. Run `npm start` and open <http://127.0.0.1:3784>. To use a different port, set `PORT` in `.env` before starting the server.

If the app asks for an AGENT-enabled key after you’ve added it, restart the server. It reads `.env` at startup.

Choose the teapot example and press Create. Answer any questions, inspect the returned image, then ask for softer lighting. Reopen the project after refreshing. Save important originals promptly. Generations and agent calls may cost money. The app does not enforce a dollar cap. Configure account spending limits before use.

## Implementation and verification

The browser posts to one local Node endpoint. The [fal Agent SDK](https://fal.ai/docs/documentation/agent/sdk/quickstart) creates a response for each new turn. Polling retrieves the same response by ID. Answers reference an existing input request. Only the server reads credentials. Text renders as plain text. URLs supplied as references are shared with fal. Browser history persists in localStorage and is visible to other users of that browser profile.

Single-user development server only. Do not expose it publicly. A hosted deployment needs authentication, per-user ownership checks and rate limits. Closing a tab does not cancel a fal job.

Run `npm test` for adapter, poster recipe, SDK and local HTTP tests. The SDK test uses the installed client and replaces only the network transport. The agent tests use simulated responses, including a clarification followed by a video result. Live generation needs a separately funded key. The client asks fal for review before generation. Check [fal pricing](https://fal.ai/docs/documentation/agent/access-and-pricing) before approving a model run.

AI disclosure — OpenAI Codex generated the implementation, tests and documentation and ran local checks.
