import createNextIntlPlugin from 'next-intl/plugin';

// Points next-intl at our request configuration (locale + messages per request).
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
};

export default withNextIntl(nextConfig);
