python -m venv .venv

call ".\.venv\Scripts\activate.bat"

pip install -r requirements.txt && pip install "pydantic[email]"

call .\.venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000"

