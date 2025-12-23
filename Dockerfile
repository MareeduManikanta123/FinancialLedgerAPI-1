# Use Node.js LTS
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package files first (for caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy rest of the application
COPY . .

# Expose app port
EXPOSE 3000

# Start the server
CMD ["node", "server.js"]
