FROM python:3.12-slim
WORKDIR /srv
COPY api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m athlete && mkdir /data && chown athlete /data
COPY api/main.py .
USER athlete
ENV ATHLETE_DB=/data/athlete.db
VOLUME ["/data"]
EXPOSE 8000
CMD ["uvicorn","main:app","--host","0.0.0.0","--port","8000"]