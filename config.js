import dotenv from 'dotenv';

dotenv.config();

export const config = {
  tenantId: process.env.TENANT_ID,
  clientId: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  siteId: process.env.SITE_ID,
  authMethod: process.env.AUTH_METHOD || 'devicecode',
  webhook: {
    port: process.env.WEBHOOK_PORT || 3000,
    baseUrl: process.env.WEBHOOK_BASE_URL || `http://localhost:${process.env.WEBHOOK_PORT || 3000}`,
    clientState: process.env.CLIENT_STATE || 'my-secret-state'
  }
};
