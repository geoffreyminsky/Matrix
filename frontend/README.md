# OpenAI + Runway Prompt Tester

React + TypeScript frontend that tests both APIs directly from the browser for local-only prompt generation:

- OpenAI text generation with the `openai` browser SDK
- Runway image generation with direct `fetch()` calls

## Quick start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add local env values in `.env.local`:

   ```env
   VITE_OPENAI_API_KEY=your_openai_key_here
   VITE_RUNWAY_API_KEY=your_runway_key_here
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open the Vite URL (usually `http://localhost:5173`), enter prompts, and run generation.

## Environment options

Create `.env.local`:

```env
VITE_OPENAI_API_KEY=
VITE_RUNWAY_API_KEY=
```

- `VITE_OPENAI_API_KEY`: used directly in the browser via the OpenAI SDK.
- `VITE_RUNWAY_API_KEY`: used directly in the browser for Runway requests.

## Scripts

- `npm run dev` - runs the local dev workflow.
- `npm run dev:client` - runs only the frontend Vite app.
- `npm run build` - builds frontend for production.
