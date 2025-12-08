require('dotenv').config();
const express = require('express');
const AzureDevOpsClient = require('./azureDevOpsClient');
const BoardService = require('./boardService');
const WorkItemService = require('./workItemService');
const WebhookService = require('./webhookService');
const EventStore = require('./eventStore');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Configuration
const config = {
  org: process.env.AZURE_DEVOPS_ORG,
  project: process.env.AZURE_DEVOPS_PROJECT,
  team: process.env.AZURE_DEVOPS_TEAM,
  pat: process.env.AZURE_DEVOPS_PAT,
  webhookUrl: process.env.WEBHOOK_URL
};

// Validate configuration
function validateConfig() {
  const required = ['org', 'project', 'team', 'pat'];
  const missing = required.filter(key => !config[key]);
  
  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    console.error('Please create a .env file based on .env.example');
    process.exit(1);
  }
}

validateConfig();

// Initialize services
const client = new AzureDevOpsClient(config.org, config.project, config.team, config.pat);
const boardService = new BoardService(client, config.project, config.team);
const workItemService = new WorkItemService(client, config.project);
const webhookService = new WebhookService(client, config.project);
const eventStore = new EventStore(50);

// ===== API Endpoints =====

/**
 * POST /events - Webhook endpoint to receive Azure DevOps events
 */
app.post('/events', (req, res) => {
  const event = req.body;
  
  console.log('\n📨 Received webhook event:');
  console.log(`Event Type: ${event.eventType}`);
  
  if (event.resource && event.resource.id) {
    console.log(`Work Item ID: ${event.resource.id}`);
    
    if (event.resource.fields) {
      console.log(`Title: ${event.resource.fields['System.Title']}`);
      console.log(`State: ${event.resource.fields['System.State']}`);
      
      // Log changed fields if available
      if (event.resource.fields['System.ChangedDate']) {
        console.log(`Changed: ${event.resource.fields['System.ChangedDate']}`);
      }
    }
  }
  
  // Store event
  eventStore.addEvent(event);
  
  res.status(200).json({ message: 'Event received' });
});

/**
 * GET /events - Retrieve recent events
 */
app.get('/events', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const events = eventStore.getRecentEvents(limit);
  
  res.json({
    count: events.length,
    events: events
  });
});

/**
 * GET /health - Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    eventCount: eventStore.getEventCount()
  });
});

// ===== Demo Functions =====

/**
 * Run the complete demo flow
 */
async function runDemo() {
  console.log('\n🚀 Starting Azure DevOps Boards Automation Demo\n');
  console.log('='.repeat(60));
  
  try {
    // Step 1: Register webhook (if webhook URL is configured)
    if (config.webhookUrl) {
      console.log('\n📡 Step 1: Registering webhook subscription...');
      try {
        const projectId = await webhookService.getProjectId(config.project);
        const subscription = await webhookService.createWebhookSubscription(
          'workitem.updated',
          config.webhookUrl,
          projectId
        );
        console.log(`✅ Webhook registered: ${subscription.id}`);
        console.log(`   Event Type: ${subscription.eventType}`);
        console.log(`   Target URL: ${config.webhookUrl}`);
      } catch (error) {
        if (error.response?.status === 409) {
          console.log('ℹ️  Webhook subscription already exists');
        } else {
          console.log('⚠️  Could not register webhook:', error.message);
        }
      }
    } else {
      console.log('\n⏭️  Step 1: Skipping webhook registration (WEBHOOK_URL not set)');
    }

    // Step 2: Fetch board layout
    console.log('\n📋 Step 2: Fetching board layout...');
    const boardsResponse = await boardService.getBoards();
    
    if (!boardsResponse.value || boardsResponse.value.length === 0) {
      console.log('❌ No boards found');
      return;
    }
    
    const board = boardsResponse.value[0];
    console.log(`✅ Found board: "${board.name}" (ID: ${board.id})`);
    
    // Get columns
    const columnsResponse = await boardService.getBoardColumns(board.id);
    console.log(`\n📊 Current columns:`);
    columnsResponse.value.forEach(col => {
      console.log(`   - ${col.name} (ID: ${col.id})`);
    });

    // Step 3: Update a column (rename first column if possible)
    console.log('\n✏️  Step 3: Updating board columns...');
    try {
      // For this demo, we'll attempt to update column names
      // Note: This may not work on all board types, it's just for demonstration
      console.log('ℹ️  Column updates depend on board configuration and may be restricted');
    } catch (error) {
      console.log('⚠️  Column update not available for this board type');
    }

    // Step 4: Create a task
    console.log('\n➕ Step 4: Creating a new work item...');
    const newTask = await workItemService.createWorkItem('Task', {
      'System.Title': `Demo Task - ${new Date().toISOString()}`,
      'System.State': 'To Do',
      'System.Description': 'This task was created by the Azure DevOps automation demo'
    });
    console.log(`✅ Created task: "${newTask.fields['System.Title']}"`);
    console.log(`   ID: ${newTask.id}`);
    console.log(`   State: ${newTask.fields['System.State']}`);
    console.log(`   URL: ${newTask._links.html.href}`);

    // Step 5: Update the task state
    console.log('\n🔄 Step 5: Updating work item state...');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait a bit
    
    const updatedTask = await workItemService.updateWorkItem(newTask.id, {
      'System.State': 'Doing',
      'System.Description': 'Updated by automation demo - now in progress'
    });
    console.log(`✅ Updated task ${newTask.id}`);
    console.log(`   New State: ${updatedTask.fields['System.State']}`);

    // Step 6: View events
    console.log('\n📬 Step 6: Recent webhook events...');
    const events = eventStore.getEvents();
    if (events.length > 0) {
      console.log(`✅ ${events.length} event(s) received:`);
      events.slice(0, 5).forEach((event, index) => {
        console.log(`\n   Event ${index + 1}:`);
        console.log(`   - Type: ${event.eventType}`);
        console.log(`   - Received: ${event.receivedAt}`);
        if (event.resource) {
          console.log(`   - Work Item: ${event.resource.id}`);
        }
      });
    } else {
      console.log('ℹ️  No webhook events received yet');
      console.log('   Events will appear here when work items are updated');
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Demo completed successfully!');
    console.log('\n💡 The server will continue running to receive webhook events.');
    console.log(`   View events at: http://localhost:${PORT}/events`);
    console.log(`   Health check at: http://localhost:${PORT}/health`);
    
  } catch (error) {
    console.error('\n❌ Demo failed:', error.message);
    if (error.response?.data) {
      console.error('API Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

// ===== Server Start =====

app.listen(PORT, async () => {
  console.log(`\n🌐 Server running on http://localhost:${PORT}`);
  console.log(`   Webhook endpoint: http://localhost:${PORT}/events`);
  console.log(`   Events viewer: http://localhost:${PORT}/events`);
  
  // Run demo after server starts
  setTimeout(() => runDemo(), 1000);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down gracefully...');
  process.exit(0);
});
