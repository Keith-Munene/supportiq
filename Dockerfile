# ─────────────────────────────────────────────
# Dockerfile — Production Container
#
# A Dockerfile is a recipe for building a container image.
# A container is like a lightweight virtual machine that
# packages your app + all its dependencies + the OS layer
# into one portable unit that runs identically everywhere.
#
# We use a MULTI-STAGE BUILD — two FROM statements:
# Stage 1 (builder): installs ALL deps and builds the app
# Stage 2 (runner):  copies only the production output
#                    — results in a much smaller final image
# ─────────────────────────────────────────────

# ── Stage 1: Build ──
# node:18-alpine = Node.js 18 on Alpine Linux (tiny ~5MB base image)
FROM node:18-alpine AS builder

# Set the working directory inside the container
WORKDIR /app

# Copy package files first — Docker caches layers, so if package.json
# hasn't changed, it skips npm install on the next build (faster)
COPY package*.json ./
COPY prisma ./prisma/

# Install ALL dependencies (including devDependencies needed for build)
RUN npm ci

# Copy the rest of the source code
COPY . .

# Generate Prisma client (needed before building)
RUN npx prisma generate

# Build the Next.js app — outputs to .next/
RUN npm run build

# ── Stage 2: Run ──
FROM node:18-alpine AS runner

WORKDIR /app

# Set to production — disables dev features, enables optimisations
ENV NODE_ENV production

# Create a non-root user for security
# Running as root inside a container is a security risk
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy only what's needed to run the app
# NOT node_modules — we only copy the built output
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

# Switch to the non-root user
USER nextjs

# Expose the port Next.js runs on
EXPOSE 3000

# Set the port as environment variable
ENV PORT 3000

# The command that runs when the container starts
CMD ["node", "server.js"]