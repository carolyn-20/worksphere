FROM node:20-alpine
WORKDIR /app
COPY api/package*.json ./api/
RUN cd api && npm ci --omit=dev
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci
COPY api ./api
COPY db ./db
COPY frontend ./frontend
RUN cd frontend && npm run build
COPY deploy/start.sh ./deploy/start.sh
RUN chmod +x ./deploy/start.sh
ENV NODE_ENV=production
CMD ["./deploy/start.sh"]
