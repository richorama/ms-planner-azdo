# Microsoft Planner Integration

A Node.js TypeScript application that integrates with Microsoft Planner using the Microsoft Graph API to create tasks programmatically.

## Features

- ✅ Create tasks in Microsoft Planner
- ✅ Set due dates for tasks
- ✅ Assign tasks to users
- ✅ OAuth 2.0 authentication using Azure AD

## Prerequisites

Before you begin, ensure you have:

- Node.js (v16 or higher)
- npm or yarn
- An Azure AD account with access to Microsoft 365
- A Microsoft Planner plan

## Setup Instructions

### 1. Register an Azure AD Application

1. Go to the [Azure Portal](https://portal.azure.com/)
2. Navigate to **Azure Active Directory** > **App registrations**
3. Click **New registration**
   - Name: `Planner Task Creator` (or any name you prefer)
   - Supported account types: Choose based on your needs
   - Click **Register**

4. After registration, note down:
   - **Application (client) ID**
   - **Directory (tenant) ID**

5. Create a client secret:
   - Go to **Certificates & secrets**
   - Click **New client secret**
   - Add a description and expiration
   - Copy the **Value** (this is your client secret - save it immediately!)

6. Configure API permissions:
   - Go to **API permissions**
   - Click **Add a permission**
   - Select **Microsoft Graph** > **Application permissions**
   - Add these permissions:
     - `Group.ReadWrite.All`
     - `Tasks.ReadWrite.All`
   - Click **Grant admin consent** (requires admin privileges)

### 2. Get Your Plan ID

You need to find your Planner plan ID. You can:

**Option A: Use Microsoft Graph Explorer**
1. Go to [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)
2. Sign in with your Microsoft 365 account
3. Run this query: `GET https://graph.microsoft.com/v1.0/me/planner/plans`
4. Find your plan and copy its `id`

**Option B: From Planner URL**
1. Open Microsoft Planner in your browser
2. Navigate to your plan
3. The URL will look like: `https://tasks.office.com/.../plans/{PLAN_ID}/...`
4. Copy the plan ID from the URL

### 3. Configure the Application

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` and add your values:
   ```
   TENANT_ID=your-tenant-id-here
   CLIENT_ID=your-client-id-here
   CLIENT_SECRET=your-client-secret-here
   PLAN_ID=your-plan-id-here
   ```

### 4. Build and Run

Build the TypeScript code:
```bash
npm run build
```

Run the application:
```bash
npm start
```

Or run directly with ts-node (development):
```bash
npm run dev
```

## Usage

The `src/index.ts` file contains example code for creating tasks. You can modify the `main()` function to create your own tasks:

```typescript
// Create a simple task
await createPlannerTask('My task title');

// Create a task with a due date
const dueDate = new Date('2025-12-31');
await createPlannerTask('Task with deadline', dueDate);

// Create a task assigned to a user
await createPlannerTask('Assigned task', undefined, 'user-id-here');
```

## Project Structure

```
ms-planner/
├── src/
│   └── index.ts          # Main application code
├── dist/                 # Compiled JavaScript (generated)
├── .env                  # Environment variables (not in git)
├── .env.example          # Example environment file
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

## API Reference

### `createPlannerTask(title, dueDate?, assignedToUserId?)`

Creates a task in Microsoft Planner.

**Parameters:**
- `title` (string): The task title (required)
- `dueDate` (Date): Optional due date for the task
- `assignedToUserId` (string): Optional user ID to assign the task to

**Returns:** Promise<void>

## Troubleshooting

### Authentication Errors

- Verify your tenant ID, client ID, and client secret are correct
- Ensure admin consent has been granted for the API permissions
- Check that your client secret hasn't expired

### Permission Errors

- Confirm the app has `Group.ReadWrite.All` and `Tasks.ReadWrite.All` permissions
- Verify admin consent was granted in Azure AD

### Plan ID Errors

- Ensure your plan ID is correct
- Verify the app has access to the group that owns the plan

## Security Notes

- Never commit your `.env` file to version control
- Keep your client secret secure
- Rotate client secrets periodically
- Use managed identities in production environments when possible

## Further Development

To extend this application, you can:

- Add more task properties (priority, progress, description)
- Implement task updates and deletions
- Add bucket assignment for tasks
- Create interactive CLI or web interface
- Implement user authentication flow (delegated permissions)

## Resources

- [Microsoft Graph API Documentation](https://docs.microsoft.com/en-us/graph/)
- [Planner API Reference](https://docs.microsoft.com/en-us/graph/api/resources/planner-overview)
- [Azure AD App Registration](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)

## License

MIT
