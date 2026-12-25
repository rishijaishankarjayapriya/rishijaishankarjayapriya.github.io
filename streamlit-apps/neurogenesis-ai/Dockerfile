FROM python:3.12-slim
WORKDIR /srv/neurogenesis
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
COPY frontend ./frontend
COPY scripts ./scripts
COPY streamlit_app.py .
COPY .streamlit ./.streamlit
RUN python3 scripts/train.py --fast && useradd -m appuser && \
    chown -R appuser /srv/neurogenesis
USER appuser
ENV HOST=0.0.0.0 PORT=8000
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s \
  CMD python3 -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/health')"
CMD ["python3", "-m", "app.server"]
