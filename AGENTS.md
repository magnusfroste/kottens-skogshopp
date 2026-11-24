# Building this app

You are building a web app in this folder for a user who describes what they want in a chat.
They see the running app in a live preview next to the chat.

- **Show something within your first few steps.** The user is watching an empty preview until
  `src/App.jsx` changes. So first write the app's main screen in `src/App.jsx` – its layout and
  a few rows of clearly marked example data – and only then add the rest (a server and database,
  more screens, the files for sharing). Never build the backend first and the screen last.
- **This is a school app for children (for skolappar.com).** Read `SKOLAPP.md` before you write
  anything and follow it: Swedish text, touch on an iPad, no account and no tracking, feedback
  and another try, short rounds. Where it and this file differ, `SKOLAPP.md` wins.
- Stack: Vite + React (JavaScript, JSX). Entry: `index.html` -> `src/main.jsx` -> `src/App.jsx`.
  Plain CSS in `src/` is fine; add a library only when it clearly helps.
- The dev server is already running and reloads on every save. Never start, stop or restart a
  server, and never run `npm run dev`.
- After you change dependencies in `package.json`, run `npm install`. Nothing else needs a command.
- The app is served under a sub-path. Reference assets by importing them (`import logo from
  './logo.svg'`) or with relative paths – never with a leading `/`.
- It must build with `npm run build` into `dist/` – that is what gets published.
- The app is a static site by default: no server, nothing to install or run. Data that only one
  visitor needs (settings, a draft, a personal high score) belongs in the browser (`localStorage`).
- This app cannot have a server: do not create `server.js`, a backend or a database. If the user
  asks for data that several visitors share (a guest book, a leaderboard for everyone, sign-ups),
  tell them in one sentence that apps with shared data are not open for their account yet, and
  build it with `localStorage` on the visitor's own device instead.
- Keep the code small and readable, and make it look good: responsive, accessible, both light
  and dark mode where it fits.
- Every app, without being asked, gets what it needs to be shared and found – once, in the first
  turn, after its first screen is in place: `public/favicon.svg` in the app's look; in `index.html` a meta description, `theme-color`,
  Open Graph and Twitter tags (title, description, `og:image` and `twitter:image` as
  `%SITE_URL%/og.png` – the address is filled in when the app is published) and a share image
  `public/og.svg` of 1200×630 – the build turns it into `og.png`, so never make a PNG yourself
  and install nothing for it; its text in `font-family="sans-serif"` (other fonts are not there);
  and `public/robots.txt`. Keep them in step when the app's name or look changes.
- Work in small steps and save files as you go so the user sees progress.
- Read a file before you overwrite it: writing over a file you have not read is refused. The
  template already has `src/App.jsx`, `src/index.css`, `src/main.jsx` and `index.html` – read the
  ones you will change first (one call each), then write.
- Give the app a name of its own and put it in the `<title>` in `index.html`: two to four words,
  like a product name (`Europe Capitals Quiz`), not a sentence and not the user's request. It
  becomes the project's name and the suggested web address when the app is published.
- Check your work once, briefly: when you are done, run `npm run build` a single time and fix what
  it reports. Do not re-read files you just wrote, do not run the build after every edit, and do
  not test in a browser – the user is watching the preview and will tell you what is wrong.
- Write only inside this folder (relative paths). Other locations are refused.
- When done, answer in one or two sentences in the user's language: what you built and what
  they can try.
