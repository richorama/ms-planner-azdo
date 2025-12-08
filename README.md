# Azure DevOps Boards Automation Demo

A Node.js demo application that demonstrates how to automate Azure DevOps Boards using the REST API. This app shows how to manage boards, create/update work items, and subscribe to webhook events.

## 🎯 Features

- **Board Management**: Fetch and display board structure and columns
- **Work Item Operations**: Create and update work items (tasks, bugs, user stories)
- **Webhook Subscriptions**: Subscribe to work item change events
- **Event Receiver**: Receive and store webhook notifications
- **Activity Viewer**: Display recent board activity via API endpoints

## 📋 Prerequisites

- Node.js (v14 or higher)
- An Azure DevOps account with:
  - An organization
  - A project
  - A team
- A Personal Access Token (PAT) with the following scopes:
  - Work Items (Read & Write)
  - Service Hooks (Manage)
  - Project & Team (Read)

## 🚀 Setup

### 1. Clone or download this project

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` and fill in your Azure DevOps details:

```env
AZURE_DEVOPS_ORG=your-org-name
AZURE_DEVOPS_PROJECT=your-project-name
AZURE_DEVOPS_TEAM=your-team-name
AZURE_DEVOPS_PAT=your-personal-access-token

# For webhook events (optional, requires public URL)
WEBHOOK_URL=https://your-public-url.ngrok.io/events

# Server port (optional, defaults to 3000)
PORT=3000
```

### 4. (Optional) Set up ngrok for webhooks

To receive webhook events, you need a public URL. Use ngrok to expose your local server:

```bash
# Install ngrok (if not already installed)
# Download from https://ngrok.com/

# Start ngrok
ngrok http 3000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io) to WEBHOOK_URL in .env
```

## 🎮 Usage

### Start the application

```bash
npm start
```

The application will:
1. Start an Express server on port 3000 (or your configured PORT)
2. Run an automated demo that:
   - Registers a webhook subscription (if WEBHOOK_URL is set)
   - Fetches your board layout
   - Creates a new task
   - Updates the task state
   - Displays any received webhook events

### API Endpoints

#### Receive Webhook Events
```
POST /events
```
Receives webhook notifications from Azure DevOps when work items are created or updated.

#### View Recent Events
```
GET /events?limit=50
```
Returns the last 50 webhook events (or specify a different limit).

Example response:
```json
{
  "count": 2,
  "events": [
    {
      "eventType": "workitem.updated",
      "resource": {
        "id": 123,
        "fields": {
          "System.Title": "Demo Task",
          "System.State": "Doing"
        }
      },
      "receivedAt": "2025-12-08T10:30:00.000Z"
    }
  ]
}
```

#### Health Check
```
GET /health
```
Returns server status and event count.

## 📁 Project Structure

```
/src
  index.js               # Main Express server and demo flow
  azureDevOpsClient.js   # REST API client with PAT authentication
  boardService.js        # Board management operations
  workItemService.js     # Work item CRUD operations
  webhookService.js      # Webhook subscription management
  eventStore.js          # In-memory event storage
```

## 🔧 How It Works

### Authentication
The app uses Personal Access Token (PAT) authentication with Azure DevOps REST API. The PAT is Base64-encoded and sent as a Basic Auth header.

### Board Operations
- Fetches boards using the Work API
- Retrieves column configuration for each board
- Can update board column names and settings

### Work Item Operations
- Creates work items using JSON Patch format
- Updates work items by modifying field values
- Supports any work item type (Task, Bug, User Story, etc.)

### Webhook Events
- Subscribes to `workitem.updated` events
- Receives POST requests with event payloads
- Stores events in memory for viewing
- Logs work item ID and changed fields

## 📝 Example Operations

### Create a Work Item
```javascript
await workItemService.createWorkItem('Task', {
  'System.Title': 'My New Task',
  'System.State': 'To Do',
  'System.Description': 'Task description'
});
```

### Update a Work Item
```javascript
await workItemService.updateWorkItem(123, {
  'System.State': 'Doing',
  'System.AssignedTo': 'user@example.com'
});
```

### Get Board Columns
```javascript
const columns = await boardService.getBoardColumns('Stories');
```

### Subscribe to Webhooks
```javascript
await webhookService.createWebhookSubscription(
  'workitem.updated',
  'https://your-url.com/events',
  projectId
);
```

## 🐛 Troubleshooting

### Authentication Errors
- Verify your PAT is valid and hasn't expired
- Ensure the PAT has the required scopes
- Check that org/project/team names are correct

### Webhook Not Receiving Events
- Verify WEBHOOK_URL is publicly accessible
- Check that ngrok is running if using it
- Ensure the webhook subscription was created successfully
- Check Azure DevOps Service Hooks settings in the web UI

### API Errors
- Check the console for detailed error messages
- Verify API version compatibility
- Ensure you have permissions for the operations

## 📚 Azure DevOps API Documentation

- [Work Items API](https://learn.microsoft.com/en-us/rest/api/azure/devops/wit/)
- [Boards API](https://learn.microsoft.com/en-us/rest/api/azure/devops/work/)
- [Service Hooks API](https://learn.microsoft.com/en-us/rest/api/azure/devops/hooks/)

## 📄 License

ISC

## 🤝 Contributing

This is a demo application. Feel free to fork and modify for your needs.
