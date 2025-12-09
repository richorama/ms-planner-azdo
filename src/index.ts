import { Client } from '@microsoft/microsoft-graph-client';
import { ClientSecretCredential } from '@azure/identity';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Azure AD App Registration credentials
const tenantId = process.env.TENANT_ID || '';
const clientId = process.env.CLIENT_ID || '';
const clientSecret = process.env.CLIENT_SECRET || '';

// Planner IDs
const planId = process.env.PLAN_ID || '';

/**
 * Initialize Microsoft Graph client with authentication
 */
function getAuthenticatedClient(): Client {
  const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
  
  const authProvider = new TokenCredentialAuthenticationProvider(credential, {
    scopes: ['https://graph.microsoft.com/.default']
  });

  return Client.initWithMiddleware({
    authProvider: authProvider
  });
}

/**
 * Create a task in Microsoft Planner
 */
async function createPlannerTask(
  title: string,
  dueDate?: Date,
  assignedToUserId?: string
): Promise<void> {
  try {
    const client = getAuthenticatedClient();

    // Prepare task object
    const task: any = {
      planId: planId,
      title: title,
    };

    // Add optional properties
    if (dueDate) {
      task.dueDateTime = dueDate.toISOString();
    }

    if (assignedToUserId) {
      task.assignments = {
        [assignedToUserId]: {
          '@odata.type': '#microsoft.graph.plannerAssignment',
          orderHint: ' !'
        }
      };
    }

    // Create the task
    const result = await client.api('/planner/tasks').post(task);

    console.log('✅ Task created successfully!');
    console.log(`   Task ID: ${result.id}`);
    console.log(`   Title: ${result.title}`);
    if (result.dueDateTime) {
      console.log(`   Due Date: ${result.dueDateTime}`);
    }
  } catch (error: any) {
    console.error('❌ Error creating task:', error.message);
    if (error.body) {
      console.error('   Details:', error.body);
    }
    throw error;
  }
}

/**
 * Main function - example usage
 */
async function main() {
  console.log('🚀 Microsoft Planner Task Creator\n');

  // Validate environment variables
  if (!tenantId || !clientId || !clientSecret || !planId) {
    console.error('❌ Missing required environment variables!');
    console.error('   Please configure .env file with:');
    console.error('   - TENANT_ID');
    console.error('   - CLIENT_ID');
    console.error('   - CLIENT_SECRET');
    console.error('   - PLAN_ID');
    process.exit(1);
  }

  try {
    // Example: Create a simple task
    await createPlannerTask('Review project documentation');

    // Example: Create a task with due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days
    await createPlannerTask('Complete code review', dueDate);

    // Example: Create a task assigned to a user (replace with actual user ID)
    // await createPlannerTask('Test new features', undefined, 'USER_ID_HERE');

    console.log('\n✨ All tasks created successfully!');
  } catch (error) {
    console.error('\n❌ Failed to create tasks');
    process.exit(1);
  }
}

// Run the application
main();
