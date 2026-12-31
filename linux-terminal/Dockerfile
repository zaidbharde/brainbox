FROM node:20-slim

# Install build tools for node-pty native module
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    git \
    bash \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY linux-terminal/package*.json ./
RUN npm install

COPY linux-terminal/ .

# Create learning data directory
RUN mkdir -p learning_data

EXPOSE 4300

CMD ["node", "server.js"]

