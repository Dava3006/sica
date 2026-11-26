import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'sica-dev-secret',
  jwtExpires: process.env.JWT_EXPIRES || '12h',
  isProduction: process.env.NODE_ENV === 'production',
};
