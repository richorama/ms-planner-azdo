import express from 'express';
import { config } from './config.js';

const app = express();

// Store received notifications
const notifications = [];

// Middleware to parse JSON bodies
app.use(express.json());

// Middleware to log all requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/**
 * Webhook endpoint to receive notifications from Microsoft Graph
 * Microsoft Graph will:
 * 1. First send a validation request with a validationToken
 * 2. Then send notification payloads when changes occur
 */
app.post('/webhook/notifications', (req, res) => {
  console.log('\n' + '='.repeat(60));
  console.log('WEBHOOK NOTIFICATION RECEIVED');
  console.log('='.repeat(60));

  // Handle validation request
  if (req.query.validationToken) {
    console.log('Validation request received');
    console.log('Validation token:', req.query.validationToken);
    console.log('='.repeat(60) + '\n');
    
    // Return the validation token in plain text
    res.type('text/plain');
    res.send(req.query.validationToken);
    return;
  }

  // Handle notification payload
  const notification = req.body;
  
  console.log('Notification details:');
  console.log(JSON.stringify(notification, null, 2));
  console.log('='.repeat(60) + '\n');

  // Validate client state
  if (notification.value) {
    for (const item of notification.value) {
      if (item.clientState !== config.webhook.clientState) {
        console.warn('⚠️  Client state mismatch!');
        console.warn(`  Expected: ${config.webhook.clientState}`);
        console.warn(`  Received: ${item.clientState}\n`);
      } else {
        console.log('✓ Client state validated');
      }

      // Store notification
      notifications.push({
        timestamp: new Date().toISOString(),
        subscriptionId: item.subscriptionId,
        changeType: item.changeType,
        resource: item.resource,
        resourceData: item.resourceData
      });

      console.log(`Change type: ${item.changeType}`);
      console.log(`Resource: ${item.resource}`);
      if (item.resourceData) {
        console.log('Resource data:', JSON.stringify(item.resourceData, null, 2));
      }
    }
  }

  // Respond with 202 Accepted
  res.status(202).send();
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    notificationsReceived: notifications.length
  });
});

/**
 * Get all received notifications
 */
app.get('/notifications', (req, res) => {
  res.json({
    count: notifications.length,
    notifications: notifications
  });
});

/**
 * Clear all notifications
 */
app.delete('/notifications', (req, res) => {
  const count = notifications.length;
  notifications.length = 0;
  res.json({
    message: `Cleared ${count} notification(s)`,
    count: count
  });
});

/**
 * Start the Express server
 */
export function startServer(port = config.webhook.port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log('\n' + '='.repeat(60));
      console.log('WEBHOOK SERVER STARTED');
      console.log('='.repeat(60));
      console.log(`Listening on port ${port}`);
      console.log(`Webhook URL: ${config.webhook.baseUrl}/webhook/notifications`);
      console.log(`Health check: ${config.webhook.baseUrl}/health`);
      console.log(`View notifications: ${config.webhook.baseUrl}/notifications`);
      console.log('='.repeat(60) + '\n');
      resolve(server);
    });

    server.on('error', (error) => {
      console.error('Server error:', error);
      reject(error);
    });
  });
}

/**
 * Get received notifications (for programmatic access)
 */
export function getNotifications() {
  return [...notifications];
}

/**
 * Clear received notifications (for programmatic access)
 */
export function clearNotifications() {
  notifications.length = 0;
}

// If this file is run directly, start the server
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer().catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export default app;
