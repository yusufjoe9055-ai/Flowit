/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverActions: {
            allowedOrigins: ["localhost:3000"],
        },
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com", // Google profile images
            },
            {
                protocol: "https",
                hostname: "avatars.githubusercontent.com", // GitHub profile images
            },
        ],
    },
};

module.exports = nextConfig;
