# Photo Search

Neoversity React homework: Theme 8 (Hooks), Module 4.

Search for images through the official Unsplash API using React, Vite and Axios. Browse a paginated gallery, view larger photographs in a modal, and see photographer credits, likes, descriptions and dimensions.

## Required Unsplash setup

1. Sign in at [Unsplash Developers](https://unsplash.com/developers).
2. Create a New Application, such as **Neoversity Photo Search**.
3. Copy the application's **Access Key** (not its Secret Key).
4. Copy `.env.example` to `.env.local` and set `UNSPLASH_ACCESS_KEY` to the actual Access Key.

Never commit `.env.local`, the Access Key, or the Secret Key. The server-side proxy reads the Access Key and attaches it to the upstream request. It is not included in the client bundle. The app does not make any requests until a search is submitted.

The Unsplash API has a limited demo quota; search only when needed. The app requests 12 photos per page, avoids repeat requests for the same search, and makes no extra request when opening a photo.

## Run locally

Use Node.js 22.12+ (or a compatible newer release) and npm.

```bash
npm ci
npm run dev
```

Open the address shown by Vite. Vite serves both the app and the local API proxy.

For PowerShell:

```powershell
Copy-Item .env.example .env.local
code .env.local
```

Restart Vite after editing the environment file.

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

The tests use mocked Unsplash responses so they do not consume the real quota and do not require an Access Key. Use `npm run format` to format source files.

## Components

- `App` — search state, request lifecycle, pagination, modal selection.
- `SearchBar` — controlled input and empty-input toast.
- `ImageGallery` — conditional list of image cards.
- `ImageCard` — small image and photographer attribution.
- `Loader` — react-spinners indicator beneath the gallery.
- `ErrorMessage` — HTTP error and retry.
- `LoadMoreBtn` — conditionally loads the next page.
- `ImageModal` — react-modal large image, photographer details, Escape and backdrop closing.

All components use default exports, separate JSX and CSS Module files. The proxy is shared by Vite and Vercel's `api/search.js` serverless function.

## Vercel

Import the GitHub repository with the Vite framework preset, add the server environment variable `UNSPLASH_ACCESS_KEY` under Project Settings > Environment Variables, and deploy. The configured build output is `dist`. No key is required for CI or building the app; live searches require the configured key.

The app uses the returned `urls.small` and `urls.regular` without modifying the image URLs, includes photographer/Unsplash links with referral parameters, and does not offer downloads.

See [Unsplash API documentation](https://unsplash.com/documentation) and [API Guidelines](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines).

Deployment is pending.
