# GitHub Projects Automation Demo

A Node.js demo application that demonstrates how to automate GitHub Projects using the GitHub GraphQL API. This app shows how to create issues, add them to projects, and receive webhook events.

## 🎯 Features

- **Project Management**: Fetch GitHub Projects (v2) details using GraphQL
- **Issue Operations**: Create GitHub issues via REST API
- **Project Integration**: Add issues to projects automatically
- **Webhook Handler**: Receive and store GitHub webhook events
- **Event Viewer**: Display recent webhook activity

## 📋 Prerequisites

- Node.js (v18 or higher for ES modules)
- A GitHub account with:
  - A repository
- A GitHub Personal Access Token with the following scopes:
  - `repo` (Full control of private repositories)
  - `project` (Read and write access to projects)
  - `read:org` (Read org and team membership) - Optional, for org projects

### 🎉 Automatic Project Creation

The app will **automatically create a GitHub Project** if it doesn't exist when you first run it!

If you want to use an existing project instead:
1. Go to https://github.com/YOUR_USERNAME?tab=projects
2. Find your project and check its URL:
   - Example: `https://github.com/users/YOUR_USERNAME/projects/3`
   - The number at the end (`3`) is your `GITHUB_PROJECT_NUMBER`
3. Update the `GITHUB_PROJECT_NUMBER` in your `.env` file

## 🚀 Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` and fill in your GitHub details:

```env
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GITHUB_OWNER=your-github-username
GITHUB_REPO=your-repo-name
GITHUB_PROJECT_NUMBER=3
WEBHOOK_SECRET=your-webhook-secret
PORT=3000
```

**Required values:**
- `GITHUB_TOKEN`: Create at https://github.com/settings/tokens (needs `repo` and `project` scopes)
- `GITHUB_OWNER`: Your GitHub username
- `GITHUB_REPO`: The repository name where issues will be created
- `GITHUB_PROJECT_NUMBER`: Any number (e.g., `1`) - the app will create the project if it doesn't exist
- `WEBHOOK_SECRET`: Any random string for webhook security (e.g., `my-secret-key-123`)

### 3. (Optional) Set up webhook

To receive webhook events, you need a public URL:

```bash
npx ngrok http 3000
```

Then configure a webhook in your GitHub repository:
1. Go to Settings → Webhooks → Add webhook
2. Payload URL: `https://your-ngrok-url.ngrok.io/webhook`
3. Content type: `application/json`
4. Secret: Use the same value as `WEBHOOK_SECRET` in `.env`
5. Select individual events: `Issues`, `Projects`, etc.

## 🎮 Usage

### Start the server

```bash
npm start
```

### Run the demo

Make a POST request to trigger the demo flow:

```bash
curl -X POST http://localhost:3000/run-demo
```

This will:
1. Fetch your GitHub Project details
2. Create a new issue in your repository
3. Add the issue to your project
4. Return the results

### View webhook events

```bash
curl http://localhost:3000/events
```

Returns the last 50 webhook events received.

## 📚 API Endpoints

### POST `/run-demo`
Runs the complete demo flow: creates an issue and adds it to the project.

**Response:**
```json
{
  "message": "Demo run completed",
  "project": "My Project",
  "issue": "https://github.com/owner/repo/issues/123",
  "projectItemId": "PVTI_..."
}
```

### POST `/webhook`
Receives webhook notifications from GitHub. Validates signature and stores events.

### GET `/events`
Returns all stored webhook events (limited to last 50).

**Response:**
```json
[
  {
    "ts": "2025-12-08T15:00:00.000Z",
    "event": {
      "type": "issues",
      "body": { ... }
    }
  }
]
```

### GET `/health`
Health check endpoint.

## 📁 Project Structure

```
/src
  server.js          # Main Express server
  github.js          # GitHub API wrapper (GraphQL + REST)
  projectService.js  # GitHub Projects operations
  issueService.js    # Issue creation
  webhook.js         # Webhook signature verification
  eventStore.js      # In-memory event storage
```

## 🔧 How It Works

### Authentication
The app uses a GitHub Personal Access Token (PAT) for authentication with both the REST and GraphQL APIs.

### GitHub Projects API (GraphQL)
- Uses GraphQL to query Projects v2
- Adds items to projects via mutations
- Supports field updates (single select fields)

### GitHub Issues API (REST)
- Creates issues using the REST API
- Returns issue details including `node_id` for GraphQL operations

### Webhook Events
- Validates webhook signatures using HMAC SHA256
- Stores events in memory (last 50)
- Logs event type and payload

## 🧪 Example Operations

### Fetch a Project
```javascript
const project = await getProject('octocat', 1);
// Returns: { id: 'PVT_...', title: 'My Project' }
```

### Create an Issue
```javascript
const issue = await createIssue('octocat', 'my-repo', 'New Issue');
// Returns: { id: 123, node_id: 'I_...', html_url: '...' }
```

### Add Issue to Project
```javascript
const itemId = await addItemToProject(projectId, issue.node_id);
// Returns: 'PVTI_...'
```

## 🐛 Troubleshooting

### "Project not found" Error
- The app will automatically create a project if it doesn't exist
- If creation fails, check that your token has the `project` scope
- Verify the project number matches if you're trying to use an existing project
- Ensure the project belongs to the user specified in `GITHUB_OWNER`

### Authentication Errors
- Verify your GitHub token is valid and hasn't expired
- Ensure the token has the required scopes (`repo`, `project`)
- Check that the username/repo are correct

### Webhook Not Receiving Events
- Verify the webhook URL is publicly accessible
- Check that ngrok is running if using it
- Ensure the webhook secret matches your `.env` file
- Verify the webhook is configured for the correct events

### GraphQL Errors
- Check that you're using a Project v2 (not classic projects)
- Verify the project number is correct
- Ensure your token has `project` scope

## 📚 GitHub API Documentation

- [GitHub GraphQL API](https://docs.github.com/en/graphql)
- [GitHub REST API](https://docs.github.com/en/rest)
- [GitHub Webhooks](https://docs.github.com/en/webhooks)
- [Projects V2 API](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-api-to-manage-projects)

## 📄 License

ISC

## 🤝 Contributing

This is a demo application. Feel free to fork and modify for your needs.
