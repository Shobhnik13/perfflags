import type {NextConfig} from 'next';

const perfflagsApiUrl = process.env.PERFFLAGS_API_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  transpilePackages: ['@perfflags/experiment-contract'],
  serverExternalPackages: ['@flagsmith/nodejs'],
  agentRules: false,
  async rewrites() {
    return [{source: '/api/perfflags/:apiPath*', destination: `${perfflagsApiUrl}/api/:apiPath*`}];
  },
};

export default nextConfig;
