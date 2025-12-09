# Microsoft Lists Automation Demo

Automate Microsoft Lists using Microsoft Graph API with Node.js. This demo showcases list creation, item management, delta queries, and webhook subscriptions.

## Features

- ✅ **Authentication**: Support for Device Code and Client Secret credentials
- ✅ **List Management**: Create lists with custom columns
- ✅ **Item Operations**: Add, update, and query list items
- ✅ **Delta Queries**: Track changes efficiently using delta links
- ✅ **Webhooks**: Subscribe to list change notifications
- ✅ **Auto-Renewal**: Automatic webhook subscription renewal
- ✅ **Express Server**: Webhook notification endpoint

## Prerequisites

- Node.js 18 or higher
- Azure AD app registration with Microsoft Graph permissions
- SharePoint site with appropriate permissions

## Setup

### 1. Clone and Install

```bash
npm install
```

### 2. Azure AD App Registration

1. Go to [Azure Portal](https://portal.azure.com) → Azure Active Directory → App registrations
2. Create a new registration or use an existing one
3. Note the **Application (client) ID** and **Directory (tenant) ID**

#### For Device Code Authentication:

4. Go to **Authentication** → **Add a platform** → **Mobile and desktop applications**
5. Enable the public client flow: **Authentication** → **Advanced settings** → Enable **Allow public client flows**

#### For Client Secret Authentication:

4. Go to **Certificates & secrets** → **New client secret**
5. Note the secret value (you won't be able to see it again!)

#### API Permissions:

6. Go to **API permissions** → **Add a permission** → **Microsoft Graph** → **Application permissions**
7. Add these permissions:
   - `Sites.ReadWrite.All`
   - `Sites.Manage.All`
   - `Sites.Read.All`
8. Click **Grant admin consent**

### 3. Find Your SharePoint Site ID

You'll need your SharePoint site ID. Use one of these methods:

**Option A: Root Site**
```bash
GET https://graph.microsoft.com/v1.0/sites/root
```

**Option B: Search by Name**
```bash
GET https://graph.microsoft.com/v1.0/sites?search=<your-site-name>
```

**Option C: By Hostname and Path**
```bash
GET https://graph.microsoft.com/v1.0/sites/<tenant>.sharepoint.com:/sites/<site-name>
```

### 4. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Azure AD App Registration
TENANT_ID=your-tenant-id
CLIENT_ID=your-client-id
CLIENT_SECRET=your-client-secret  # Only needed for clientsecret auth

# Microsoft Graph Configuration
SITE_ID=your-sharepoint-site-id

# Webhook Configuration (for webhook testing)
WEBHOOK_PORT=3000
WEBHOOK_BASE_URL=https://your-public-url.ngrok.io  # See webhook setup below
CLIENT_STATE=your-secret-state-string

# Authentication Method (devicecode or clientsecret)
AUTH_METHOD=devicecode
```

## Usage

### Run the Demo

```bash
npm start
```

The demo will:
1. Authenticate with Microsoft Graph
2. Create a new Microsoft List with custom columns
3. Add and update list items
4. Demonstrate delta queries
5. Start a webhook server
6. Attempt to create a webhook subscription (requires public URL)

### Run Just the Webhook Server

```bash
npm run server
```

## Webhook Setup (Optional)

Webhooks require a publicly accessible HTTPS endpoint. For local development:

### Using ngrok

1. Install ngrok: https://ngrok.com/
2. Start ngrok:
   ```bash
   ngrok http 3000
   ```
3. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
4. Update `WEBHOOK_BASE_URL` in `.env` with this URL
5. Run the demo again

### Webhook Endpoints

- **Notifications**: `POST /webhook/notifications` - Receives change notifications
- **Health Check**: `GET /health` - Server status
- **View Notifications**: `GET /notifications` - List all received notifications
- **Clear Notifications**: `DELETE /notifications` - Clear notification history

## Project Structure

```
├── auth.js           # Microsoft Graph authentication
├── config.js         # Configuration management
├── demo.js           # End-to-end demonstration
├── lists.js          # List and item operations
├── server.js         # Express webhook server
├── subscriptions.js  # Webhook subscription management
├── package.json      # Dependencies and scripts
├── .env.example      # Environment template
└── README.md         # This file
```

## API Functions

### Authentication (`auth.js`)

```javascript
import { getGraphClient } from './auth.js';
const client = await getGraphClient('devicecode'); // or 'clientsecret'
```

### List Operations (`lists.js`)

```javascript
import { createList, addListItem, updateListItem, getListDelta } from './lists.js';

// Create a list
const list = await createList(client, siteId, 'My List');

// Add an item
const item = await addListItem(client, siteId, listId, {
  Title: 'Task 1',
  Status: 'In Progress'
});

// Update an item
await updateListItem(client, siteId, listId, itemId, {
  Status: 'Completed'
});

// Get changes (delta query)
const delta = await getListDelta(client, siteId, listId, deltaLink);
```

### Subscriptions (`subscriptions.js`)

```javascript
import { createListSubscription, renewSubscription } from './subscriptions.js';

// Create subscription
const subscription = await createListSubscription(
  client,
  siteId,
  listId,
  'https://your-url.com/webhook/notifications'
);

// Renew subscription
await renewSubscription(client, subscription.id);
```

## Authentication Methods

### Device Code Flow (Interactive)

Best for development and testing. Prompts you to authenticate in a browser.

```env
AUTH_METHOD=devicecode
```

### Client Secret Flow (Unattended)

Best for production and automation. Uses app-only permissions.

```env
AUTH_METHOD=clientsecret
CLIENT_SECRET=your-secret-value
```

## Delta Queries

Delta queries efficiently track changes by storing a delta link. The first query returns all items and a delta link. Subsequent queries using that link return only changes since the last query.

```javascript
// First call - returns all items
const delta1 = await getListDelta(client, siteId, listId);

// Second call - returns only changes
const delta2 = await getListDelta(client, siteId, listId, delta1.deltaLink);
```

## Troubleshooting

### "Insufficient privileges" Error

- Ensure API permissions are granted in Azure AD
- Click "Grant admin consent" for application permissions
- Wait a few minutes for permissions to propagate

### "Site not found" Error

- Verify your `SITE_ID` is correct
- Ensure the app has access to the SharePoint site
- Check that `Sites.Read.All` permission is granted

### Webhook Validation Failed

- Ensure your webhook URL is publicly accessible via HTTPS
- Microsoft Graph must be able to reach your endpoint
- Use ngrok or similar for local testing

### Authentication Timeout

- Check your `TENANT_ID` and `CLIENT_ID` are correct
- For device code flow, complete the authentication within the time limit
- For client secret flow, ensure the secret hasn't expired

## Resources

- [Microsoft Graph API Documentation](https://docs.microsoft.com/graph)
- [SharePoint Lists API](https://docs.microsoft.com/graph/api/resources/list)
- [Delta Queries](https://docs.microsoft.com/graph/delta-query-overview)
- [Change Notifications](https://docs.microsoft.com/graph/webhooks)

## License

ISC
