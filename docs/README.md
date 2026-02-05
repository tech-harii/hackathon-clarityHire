ClarityHire - Frontend & Backend Quick Start

Scripts:
- run-frontend.bat: Start the frontend dev server (Windows)
- run-backend.bat: Start the Python backend (Windows)
- stop-all.bat: Stop all frontend/backend processes started by the launcher
- log-frontend.bat: Frontend logging (optional helper)
- kill-frontend.bat: Terminate frontend and backend processes
- run-fullstack.bat: Removed in favor of run-frontend and run-backend
- run-fullstack.bat: Deprecated; scripts removed. Use run-frontend.bat and run-backend.bat instead.
- log-frontend.bat: Frontend logging (optional helper)
- kill-frontend.bat: Terminate frontend and backend processes

Usage:
- Open a Windows Command Prompt or Explorer and run the batch files from the repo root.
- For a single click, just double-click run-frontend.bat to launch the frontend, or run-backend.bat to launch the backend.
- To run both, you can run each in separate windows or create your own batch that starts both.

Notes:
- Frontend uses Vite and a React SPA with mock document UI (no backend required for testing the UI).
- Backend startup requires Python and uvicorn; ensure dependencies are installed.
