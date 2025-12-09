FROM node:20-bullseye AS frontend-build

WORKDIR /app/frontend

COPY Frontend/package*.json ./
COPY Frontend/tsconfig*.json Frontend/vite.config.ts Frontend/index.html ./
COPY Frontend/src ./src
COPY Frontend/public ./public

RUN npm install
RUN npm run build


FROM python:3.12-slim AS backend

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
     build-essential \
     default-libmysqlclient-dev \
     pkg-config \
  && rm -rf /var/lib/apt/lists/*

COPY Backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY Backend ./Backend

COPY --from=frontend-build /app/frontend/dist ./Frontend/dist

COPY start.sh ./start.sh
RUN chmod +x ./start.sh

EXPOSE 8000 5173

CMD ["./start.sh"]
