import { Client } from '@microsoft/microsoft-graph-client';
import { DeviceCodeCredential, ClientSecretCredential } from '@azure/identity';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials/index.js';
import { config } from './config.js';

/**
 * Creates a Microsoft Graph client with authentication
 * @param {string} method - Authentication method: 'devicecode' or 'clientsecret'
 * @returns {Promise<Client>} Authenticated Graph client
 */
export async function getGraphClient(method = config.authMethod) {
  let credential;

  if (method === 'devicecode') {
    console.log('Using Device Code authentication...');
    credential = new DeviceCodeCredential({
      tenantId: config.tenantId,
      clientId: config.clientId,
      userPromptCallback: (info) => {
        console.log('\n' + '='.repeat(60));
        console.log('DEVICE CODE AUTHENTICATION');
        console.log('='.repeat(60));
        console.log(info.message);
        console.log('='.repeat(60) + '\n');
      }
    });
  } else if (method === 'clientsecret') {
    console.log('Using Client Secret authentication...');
    if (!config.clientSecret) {
      throw new Error('CLIENT_SECRET is required for clientsecret authentication method');
    }
    credential = new ClientSecretCredential(
      config.tenantId,
      config.clientId,
      config.clientSecret
    );
  } else {
    throw new Error('Invalid authentication method. Use "devicecode" or "clientsecret"');
  }

  const authProvider = new TokenCredentialAuthenticationProvider(credential, {
    scopes: [
      'https://graph.microsoft.com/.default'
    ]
  });

  const client = Client.initWithMiddleware({
    authProvider
  });

  // Test the authentication
  try {
    await client.api('/me').get();
    console.log('✓ Authentication successful\n');
  } catch (error) {
    if (error.statusCode === 403) {
      console.log('✓ Authentication successful (application-only context)\n');
    } else {
      throw error;
    }
  }

  return client;
}

/**
 * Get required Graph API scopes
 */
export function getRequiredScopes() {
  return [
    'Sites.ReadWrite.All',
    'Sites.Manage.All',
    'Sites.Read.All'
  ];
}
