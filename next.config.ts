/**
 * next.config.js — Next.js Configuration
 *
 * Controls how Next.js builds and runs the application.
 * Key settings here:
 * - Images: allows loading avatars from any HTTPS source
 * - We keep this minimal — Next.js works great with defaults
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow profile images from external URLs (e.g. Google OAuth avatars)
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
}

module.exports = nextConfig