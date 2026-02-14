FROM python:3.13-slim

WORKDIR /app

COPY vendor ./vendor
COPY app ./app

ENV PYTHONPATH=/app/vendor
ENV LD_LIBRARY_PATH=/app/vendor/psycopg_binary.libs

EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
