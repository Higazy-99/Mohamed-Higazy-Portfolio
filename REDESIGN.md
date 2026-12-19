# Portfolio redesign

Portfolio redesign with an interactive homepage, motion and internal UX case studies. Production is deployed by the existing Vercel integration from the main branch.

Run with Node 22 or newer.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
```

Build with the destination URL when deploying to a separate domain.

```sh
SITE_URL=https://your-domain.example npm run build
```

The optional local Rockstar specimen is personal-use only and is excluded from Git and production builds. Anton is the production display fallback. A suitable webfont license is needed to include Rockstar in a deployed release.
