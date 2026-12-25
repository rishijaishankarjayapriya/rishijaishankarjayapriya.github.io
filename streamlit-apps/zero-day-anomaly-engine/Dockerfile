FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY engine.py app.py dashboard.html results.json ./
COPY plots ./plots
# model.pkl is trained on first boot if absent; bake it in for fast start:
COPY model.pkl ./
ENV PORT=8000 ZD_MODEL_PATH=/app/model.pkl
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s \
  CMD python -c "import urllib.request;urllib.request.urlopen('http://localhost:8000/health')"
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
