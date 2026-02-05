Frontend Launch Guide (Windows)

- One-click launcher: run-frontend.bat
- Optional backend: run-frontend.bat backend
- Stop everything: kill-frontend.bat

What run-frontend.bat does
- Navigates to the frontend directory, installs dependencies if needed, and starts the Vite dev server in a new window.
- If you pass the argument 'backend', it also attempts to start a backend server in another new window (uvicorn on port 8000).

How to use
- Double-click run-frontend.bat at repo root or run from CMD:
  - cd C:\cursor\project\clarity-hire
  - run-frontend.bat
- To start frontend and backend in one go:
  - run-frontend.bat backend
- To stop everything:
  - Double-click kill-frontend.bat or run from CMD:
  - kill-frontend.bat

Notes
- Requires Node.js for frontend (npm install will run if dependencies aren’t installed).
- If the backend is invoked, Python and uvicorn should be set up on the system.
- The frontend dev server defaults to http://localhost:5173/; if that port is in use, you can override via npm run dev -- --port <port> or adjust the start script.
