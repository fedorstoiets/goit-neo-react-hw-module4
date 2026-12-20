# React Homework — Module 4: Hooks

GoIT Neoversity • Topic 8: Hooks

**Photo Search** is a responsive React application for searching photographs
through the official Unsplash API. It demonstrates asynchronous HTTP
requests with Axios, React hooks, conditional rendering, pagination, modal
dialogs, and a server-side API proxy.

## Submission links

- [GitHub repository](https://github.com/fedorstoiets/goit-neo-react-hw-module4)
- [Live application on Vercel](https://goit-neo-react-hw-module4-alpha-three.vercel.app/)
- [Download the latest repository ZIP](https://github.com/fedorstoiets/goit-neo-react-hw-module4/archive/refs/heads/main.zip)

## Implemented functionality

- Search Unsplash photographs by keyword using a controlled search form.
- Reject empty or whitespace-only submissions with a React Hot Toast
  notification. No API call is made until a valid search is submitted.
- Display results in a responsive gallery using the supplied `urls.small`
  thumbnail URLs and stable image ID keys.
- Show a loading indicator below the gallery while fetching results.
- Load 12 images per page. Append subsequent pages to existing results,
  deduplicate images by ID, and hide Load more when no further pages exist.
- Retain previously loaded images while requesting the next page.
- Clear previous results and reset pagination for a different search.
- Avoid duplicate requests for the current query and cancel outdated requests.
- Display no-results and HTTP-error messages, with a retry option for errors.
- Open the original `urls.regular` image in an accessible React Modal dialog.
- Close the modal with Escape, the backdrop, or the Close button.
- Display photographer attribution, image description (when available),
  likes, and dimensions.

## Component architecture

| Component      | Props                    | Responsibility                                                                        |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------- |
| `App`          | None                     | Owns the search query, results, pagination, loading state, errors, and selected image |
| `SearchBar`    | `onSubmit`               | Manages search input and checks empty submissions                                     |
| `ImageGallery` | `images`, `onImageClick` | Renders the results as a list with stable keys                                        |
| `ImageCard`    | `image`, `onClick`       | Displays a thumbnail and attribution                                                  |
| `Loader`       | None                     | Displays a react-spinners loading indicator                                           |
| `ErrorMessage` | `message`, `onRetry`     | Displays an error and allows retrying                                                 |
| `LoadMoreBtn`  | `onClick`                | Requests the next page                                                                |
| `ImageModal`   | `image`, `onClose`       | Displays the regular-sized image and metadata                                         |

Every component has its own matching folder, JSX file, and CSS Module.
All React components use default exports. The root `App` coordinates the
child components through props.

## Request lifecycle and API integration

The browser uses Axios to send search requests to the same-origin
`/api/search` endpoint. In local development, Vite middleware handles
this endpoint; on Vercel, `api/search.js` handles it as a serverless function.
Both use the shared `server/search.js` implementation.

The proxy validates the query and page, sends the Access Key in the
authorization header, requests 12 results per page from the Unsplash
`/search/photos` endpoint, and returns the result array and total counts.
It reports configuration, quota, and upstream request failures without
exposing credentials.

The `App` component uses `useState` for application state, `useRef` to
track the active request, and `useEffect` for unmount cleanup.
`AbortController` cancels obsolete browser requests, so a slow response for
a previous query cannot overwrite the current results.

Opening a modal uses already-returned image metadata and URLs; it does not
make another Unsplash API request. Photographer and Unsplash links include
referral attribution parameters. Image URLs are not modified, and the app
does not offer downloads.

## Required Unsplash setup

1. Sign in at [Unsplash Developers](https://unsplash.com/developers).
2. Create a New Application, such as **Neoversity Photo Search**.
3. Copy its **Access Key**, not its Secret Key.
4. Create a local `.env.local` file based on `.env.example`.

```dotenv
UNSPLASH_ACCESS_KEY=your_access_key
```

The Access Key is read server-side. Do not add the `VITE_` prefix or commit
real credentials. The Secret Key is not needed. Keep `.env.local` private;
the repository includes only the empty example file.

The demo API has a limited hourly quota. The application does not fetch
images on initial load or for empty searches. Use real searches sparingly;
the automated tests use mocked responses and consume no real API quota.

See the [Unsplash API documentation](https://unsplash.com/documentation)
and [API Guidelines](https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines).

## Technology stack

- React 19 — functional components, JSX, hooks, and state.
- Vite 7 — development server, API middleware, and production build.
- Axios — browser and server HTTP requests.
- React Hot Toast — empty-search notification.
- React Spinners — loading indicator.
- React Modal — image detail dialog.
- CSS Modules — responsive component-scoped styling.
- ESLint and Prettier — code checks and formatting.
- Vitest and React Testing Library — automated tests.
- GitHub Actions — continuous integration.
- Vercel — static frontend and serverless API deployment.

## Project structure

```text
goit-neo-react-hw-module4/
├── .github/
│   └── workflows/
│       └── ci.yml
├── api/
│   └── search.js
├── server/
│   └── search.js
├── src/
│   ├── components/
│   │   ├── App/
│   │   │   ├── App.jsx
│   │   │   └── App.module.css
│   │   ├── SearchBar/
│   │   │   ├── SearchBar.jsx
│   │   │   └── SearchBar.module.css
│   │   ├── ImageGallery/
│   │   │   ├── ImageGallery.jsx
│   │   │   └── ImageGallery.module.css
│   │   ├── ImageCard/
│   │   │   ├── ImageCard.jsx
│   │   │   └── ImageCard.module.css
│   │   ├── Loader/
│   │   │   ├── Loader.jsx
│   │   │   └── Loader.module.css
│   │   ├── ErrorMessage/
│   │   │   ├── ErrorMessage.jsx
│   │   │   └── ErrorMessage.module.css
│   │   ├── LoadMoreBtn/
│   │   │   ├── LoadMoreBtn.jsx
│   │   │   └── LoadMoreBtn.module.css
│   │   └── ImageModal/
│   │       ├── ImageModal.jsx
│   │       └── ImageModal.module.css
│   ├── services/
│   │   └── images.js
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── App.test.jsx
│   ├── fixtures.js
│   └── search.test.js
├── .env.example
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
└── README.md
```

## Getting started

Use Node.js 22.12+ (or a compatible newer release) and npm.

```bash
git clone https://github.com/fedorstoiets/goit-neo-react-hw-module4.git
cd goit-neo-react-hw-module4
npm ci
```

Create the local environment file as described above. In PowerShell:

```powershell
Copy-Item .env.example .env.local
code .env.local
```

Insert your Access Key, save the file, and start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173/`).
Restart Vite after changing the environment file.

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

| Command                | Purpose                                            |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Start Vite and the local API middleware            |
| `npm run format`       | Apply Prettier formatting                          |
| `npm run format:check` | Verify formatting without modifying files          |
| `npm run lint`         | Run ESLint                                         |
| `npm test`             | Run the automated tests with mocked API responses  |
| `npm run build`        | Generate the optimized production build in `dist/` |
| `npm run preview`      | Preview the production build locally               |

All 17 automated tests pass. Tests cover empty search, search and pagination,
out-of-order responses, no results, errors and retry, modal functionality,
and server proxy validation, authorization, quota handling, and safe errors.
No API key is needed for CI or the production build.

## Acceptance checklist

- [x] Repository is named `goit-neo-react-hw-module4`.
- [x] GitHub and Vercel submission links are included.
- [x] The project uses Vite.
- [x] The live application was tested with no console errors or warnings.
- [x] All components have matching JSX and CSS Module files.
- [x] All components use default exports.
- [x] Axios is used for HTTP requests.
- [x] Clean JavaScript and Prettier formatting are verified.
- [x] Component styling uses CSS Modules.
- [x] All required search, gallery, loader, error, pagination and modal
      components are implemented.

## Live browser verification

A Chromium smoke test on the production Vercel URL confirmed HTTP 200,
empty-search validation, no initial API request, duplicate-query prevention,
12 real Unsplash results on the first page, 12 additional results via Load
more, and loading of all 24 thumbnails. The regular-sized image loaded in
the modal, which closed correctly with Escape and the backdrop. The page
fit a 360-pixel mobile viewport without horizontal overflow. The test
used only two real search requests and reported no browser console errors,
warnings, or failed network requests.

## Vercel deployment

The repository's `vercel.json` specifies Vite, the build command
`npm run build`, and output directory `dist`.

Set `UNSPLASH_ACCESS_KEY` in the project's Environment Variables for
the Production environment. Redeploy after changing the variable. The
serverless proxy needs the configured Access Key to perform live searches.
