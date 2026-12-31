FROM node:20-slim

# Install compilers and runtimes
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    gcc \
    g++ \
    default-jdk \
    sqlite3 \
    octave \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files from backend directory
COPY backend/package*.json ./
RUN npm ci --omit=dev

# Copy source from backend directory
COPY backend/ ./

# Create data directory for SQLite
RUN mkdir -p data

# Expose port
EXPOSE 4100

# Start server
CMD ["node", "server.js"]

