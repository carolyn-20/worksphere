module.exports = {
  output: 'standalone',
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4001') + '/api/v1/:path*' }];
  },
};
