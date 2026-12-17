# ThankU

**Community-Powered Financial Support Platform**  
*"Give freely. Live fully."*

An interactive, mobile-responsive fintech prototype built with React, Vite, TypeScript, Tailwind CSS, Lucide React, and React Router, with local mock data and `localStorage` persistence.

## Local Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Demo Credentials
- **Instant Demo Login:** Available directly on the Landing and Login screens.
- **Simulated Mobile OTP Login:** Any 10-digit mobile number with fixed demo OTP `123456`.

## Production Build

```bash
npm run build
npm run preview
```

## Deployment (Netlify or Vercel)

### Netlify
1. Connect this repository or upload the `dist/` folder after running `npm run build`.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add a `_redirects` rule (`/* /index.html 200`) if deploying SPA routes.

### Vercel
1. Import the project in Vercel.
2. Framework Preset: **Vite**
3. Build command: `npm run build`
4. Output directory: `dist`
