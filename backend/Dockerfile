FROM python:3.12-slim

WORKDIR /app

# SQLite DB stored in /data (mounted volume)
ENV SQLITE_URL=sqlite+aiosqlite:////data/clarity_hire.db

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
