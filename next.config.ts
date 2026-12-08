import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	// Stops `next dev` writing an AGENTS.md file into the repo.
	agentRules: false,
	experimental: {
		// Stops `next dev` writing upgrade reminders into an AGENTS.md file.
		agentUpgrade: false,
	},
	images: {
		// Card images come from Storyblok's asset CDN.
		remotePatterns: [{ protocol: 'https', hostname: 'a.storyblok.com' }],
	},
};

export default nextConfig;
