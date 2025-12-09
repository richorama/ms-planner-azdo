import { getGraphClient } from './auth.js';
import { createList, addListItem, updateListItem, getListDelta, loadDeltaLink } from './lists.js';
import { createListSubscription, listSubscriptions } from './subscriptions.js';
import { startServer, getNotifications } from './server.js';
import { config } from './config.js';

/**
 * Main demo function
 */
async function main() {
  try {
    console.log('\n' + '='.repeat(60));
    console.log('MICROSOFT LISTS AUTOMATION DEMO');
    console.log('='.repeat(60) + '\n');

    // Step 1: Authenticate
    console.log('Step 1: Authenticating...');
    const client = await getGraphClient();

    // Verify site ID is configured
    if (!config.siteId) {
      console.error('❌ SITE_ID is not configured in .env file');
      console.log('\nTo find your site ID, use one of these methods:');
      console.log('1. GET https://graph.microsoft.com/v1.0/sites?search=<site-name>');
      console.log('2. GET https://graph.microsoft.com/v1.0/sites/<hostname>:/<site-path>');
      console.log('3. GET https://graph.microsoft.com/v1.0/sites/root (for root site)\n');
      process.exit(1);
    }

    const siteId = config.siteId;

    // Step 2: Create a list
    console.log('Step 2: Creating a Microsoft List...');
    const listName = `Demo List ${Date.now()}`;
    const list = await createList(client, siteId, listName);
    const listId = list.id;

    // Step 3: Add an item
    console.log('Step 3: Adding an item to the list...');
    const item1 = await addListItem(client, siteId, listId, {
      Title: 'First Task',
      Status: 'Not Started',
      Priority: 'High',
      Description: 'This is the first task created by the demo'
    });

    // Step 4: Update the item
    console.log('Step 4: Updating the item...');
    await updateListItem(client, siteId, listId, item1.id, {
      Status: 'In Progress',
      Description: 'Updated description - work has begun'
    });

    // Step 5: Add another item
    console.log('Step 5: Adding another item...');
    const item2 = await addListItem(client, siteId, listId, {
      Title: 'Second Task',
      Status: 'Not Started',
      Priority: 'Medium',
      Description: 'This is the second task'
    });

    // Step 6: Show delta query output
    console.log('Step 6: Running delta query...');
    const delta1 = await getListDelta(client, siteId, listId);
    console.log(`Initial delta query returned ${delta1.items.length} items:`);
    delta1.items.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.fields?.Title || 'Untitled'} (ID: ${item.id})`);
    });
    console.log();

    // Wait a moment and update an item
    console.log('Waiting 2 seconds before making another change...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await updateListItem(client, siteId, listId, item2.id, {
      Status: 'Completed'
    });

    // Run delta query again to show only changes
    console.log('Step 7: Running delta query again (should show only changes)...');
    const savedDeltaLink = await loadDeltaLink(listId);
    const delta2 = await getListDelta(client, siteId, listId, savedDeltaLink);
    console.log(`Delta query returned ${delta2.items.length} changed item(s):`);
    delta2.items.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.fields?.Title || 'Untitled'} (ID: ${item.id})`);
      if (item.fields?.Status) {
        console.log(`     Status: ${item.fields.Status}`);
      }
    });
    console.log();

    // Step 8: Start the webhook server
    console.log('Step 8: Starting webhook server...');
    await startServer();

    // Step 9: Create subscription (optional - requires publicly accessible URL)
    console.log('Step 9: Creating webhook subscription...');
    console.log('⚠️  Note: Webhook subscriptions require a publicly accessible URL');
    console.log(`   Current webhook URL: ${config.webhook.baseUrl}/webhook/notifications\n`);

    if (config.webhook.baseUrl.includes('localhost') || config.webhook.baseUrl.includes('127.0.0.1')) {
      console.log('⚠️  Using localhost URL - subscription may fail');
      console.log('   For testing webhooks, use a tool like ngrok to expose your local server:');
      console.log('   1. Install ngrok: https://ngrok.com/');
      console.log('   2. Run: ngrok http 3000');
      console.log('   3. Update WEBHOOK_BASE_URL in .env with the ngrok URL');
      console.log('   4. Run the demo again\n');
      
      console.log('Skipping subscription creation. Press Ctrl+C to exit.\n');
    } else {
      try {
        const callbackUrl = `${config.webhook.baseUrl}/webhook/notifications`;
        const subscription = await createListSubscription(client, siteId, listId, callbackUrl);
        
        console.log('✓ Subscription created successfully!');
        console.log('  Make changes to the list in SharePoint to receive notifications.\n');

        // List all subscriptions
        console.log('Current subscriptions:');
        const subscriptions = await listSubscriptions(client);
        subscriptions.forEach((sub, index) => {
          console.log(`  ${index + 1}. ${sub.id}`);
          console.log(`     Resource: ${sub.resource}`);
          console.log(`     Expires: ${sub.expirationDateTime}`);
        });
        console.log();
      } catch (error) {
        console.error('❌ Failed to create subscription:', error.message);
        console.log('   This is expected if using a localhost URL.\n');
      }
    }

    // Step 10: Wait for notifications
    console.log('='.repeat(60));
    console.log('DEMO SETUP COMPLETE');
    console.log('='.repeat(60));
    console.log('\nThe demo has completed the following:');
    console.log(`  ✓ Created list: "${list.displayName}"`);
    console.log(`  ✓ Added 2 items`);
    console.log(`  ✓ Updated items`);
    console.log(`  ✓ Demonstrated delta queries`);
    console.log(`  ✓ Started webhook server on port ${config.webhook.port}`);
    console.log('\nYou can now:');
    console.log('  • Visit the list in SharePoint to make changes');
    console.log(`  • View received notifications: http://localhost:${config.webhook.port}/notifications`);
    console.log(`  • Check server health: http://localhost:${config.webhook.port}/health`);
    console.log('\nPress Ctrl+C to exit.\n');

    // Keep the process running to receive notifications
    setInterval(() => {
      const notifications = getNotifications();
      if (notifications.length > 0) {
        console.log(`\n📬 ${notifications.length} notification(s) received so far`);
      }
    }, 30000); // Check every 30 seconds

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.body) {
      console.error('Details:', JSON.stringify(error.body, null, 2));
    }
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nShutting down gracefully...');
  process.exit(0);
});

// Run the demo
main();
