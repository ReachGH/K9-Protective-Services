# K9 Guardian ReactJS

A standalone JavaScript project: React 19 frontend, Vite, Tailwind CSS and a
Node.js backend. All files needed by the app are in this folder.

## Local development

Install Node.js 22.12 or newer, then run from this folder:

    npm install
    npm run dev

One command starts both React (http://localhost:5173) and the Node.js backend
(http://localhost:3001). Vite proxies /api requests to Node.js.

On Windows, use npm.cmd if PowerShell blocks npm.ps1.

## Run the built application

    npm run build
    npm start

Open http://localhost:3001. Node.js serves both the built React website and API.
No Replit, pnpm workspace, external server or database is required.
You can move this entire folder to another location or computer.

Set PORT to change the backend port. Set HOST=0.0.0.0 if you want the server
accessible from other computers. The default host is local only.

## Project files

- src/main.jsx: React entry point
- src/App.jsx: pages, routing and enquiry form
- src/components/: JavaScript/JSX React components
- src/hooks/ and src/lib/: JavaScript hooks and utilities
- src/index.css: styles
- public/: images and favicon
- server/index.js: Node.js API and production web server
- scripts/dev.js: starts the frontend and backend together
- vite.config.js: frontend build configuration

## Enquiries

1. Create a form in Formspree and set its email notification recipient to
   `info@k9protectiveservices.com.au`. Verify the recipient if prompted.
2. In the form's **Integration** tab, copy the ID from the endpoint
   `https://formspree.io/f/<form-id>`. Set `VITE_FORMSPREE_FORM_ID` to just that
   ID in **Vercel → Project → Settings → Environment Variables** for the
   deployment environment you intend to use. This value is public.
3. Redeploy the site, submit a test enquiry, then check the Formspree
   submissions dashboard and the recipient inbox.

For local testing, put the same variable in `.env.local` and restart
`npm run dev`. The browser submits the form directly to Formspree.
Formspree and the recipient mailbox receive contact details and message contents. Keep
Formspree's spam filtering enabled and limit dashboard and inbox access.
Existing records in `data/enquiries.jsonl` are historical records.
On the standalone server, `GET /api/health` checks server liveness.
