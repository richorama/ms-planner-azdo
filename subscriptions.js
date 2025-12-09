import fs from 'fs/promises';
import { config } from './config.js';

const SUBSCRIPTIONS_FILE = 'subscriptions.json';

/**
 * Creates a webhook subscription for list changes
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listId - List ID
 * @param {string} callbackUrl - URL to receive webhook notifications
 * @returns {Promise<Object>} Subscription object
 */
export async function createListSubscription(client, siteId, listId, callbackUrl) {
  console.log('Creating webhook subscription...');

  // Calculate expiration date (maximum 3 days for most resources, 42300 minutes)
  const expirationDateTime = new Date();
  expirationDateTime.setDate(expirationDateTime.getDate() + 3);

  const subscription = {
    changeType: 'created,updated,deleted',
    notificationUrl: callbackUrl,
    resource: `/sites/${siteId}/lists/${listId}`,
    expirationDateTime: expirationDateTime.toISOString(),
    clientState: config.webhook.clientState
  };

  try {
    const result = await client
      .api('/subscriptions')
      .post(subscription);

    console.log(`✓ Subscription created (ID: ${result.id})`);
    console.log(`  Expires: ${result.expirationDateTime}\n`);

    // Save subscription info for renewal
    await saveSubscription(result);

    return result;
  } catch (error) {
    console.error('Error creating subscription:', error);
    if (error.body) {
      console.error('Error details:', JSON.stringify(error.body, null, 2));
    }
    throw error;
  }
}

/**
 * Renews an existing subscription
 * @param {Client} client - Authenticated Graph client
 * @param {string} subscriptionId - Subscription ID to renew
 * @returns {Promise<Object>} Updated subscription object
 */
export async function renewSubscription(client, subscriptionId) {
  console.log(`Renewing subscription ${subscriptionId}...`);

  // Calculate new expiration date (3 days from now)
  const expirationDateTime = new Date();
  expirationDateTime.setDate(expirationDateTime.getDate() + 3);

  try {
    const result = await client
      .api(`/subscriptions/${subscriptionId}`)
      .patch({
        expirationDateTime: expirationDateTime.toISOString()
      });

    console.log(`✓ Subscription renewed`);
    console.log(`  New expiration: ${result.expirationDateTime}\n`);

    // Update saved subscription info
    await saveSubscription(result);

    return result;
  } catch (error) {
    console.error('Error renewing subscription:', error.message);
    throw error;
  }
}

/**
 * Gets details of an existing subscription
 * @param {Client} client - Authenticated Graph client
 * @param {string} subscriptionId - Subscription ID
 * @returns {Promise<Object>} Subscription object
 */
export async function getSubscription(client, subscriptionId) {
  const result = await client
    .api(`/subscriptions/${subscriptionId}`)
    .get();

  return result;
}

/**
 * Lists all active subscriptions
 * @param {Client} client - Authenticated Graph client
 * @returns {Promise<Array>} Array of subscription objects
 */
export async function listSubscriptions(client) {
  const result = await client
    .api('/subscriptions')
    .get();

  return result.value || [];
}

/**
 * Deletes a subscription
 * @param {Client} client - Authenticated Graph client
 * @param {string} subscriptionId - Subscription ID to delete
 */
export async function deleteSubscription(client, subscriptionId) {
  console.log(`Deleting subscription ${subscriptionId}...`);

  await client
    .api(`/subscriptions/${subscriptionId}`)
    .delete();

  console.log(`✓ Subscription deleted\n`);

  // Remove from saved subscriptions
  await removeSubscription(subscriptionId);
}

/**
 * Saves subscription info to file
 */
async function saveSubscription(subscription) {
  try {
    let data = [];
    try {
      const content = await fs.readFile(SUBSCRIPTIONS_FILE, 'utf-8');
      data = JSON.parse(content);
    } catch (err) {
      // File doesn't exist yet
    }

    // Update or add subscription
    const index = data.findIndex(s => s.id === subscription.id);
    if (index >= 0) {
      data[index] = subscription;
    } else {
      data.push(subscription);
    }

    await fs.writeFile(SUBSCRIPTIONS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving subscription:', error.message);
  }
}

/**
 * Removes subscription from file
 */
async function removeSubscription(subscriptionId) {
  try {
    const content = await fs.readFile(SUBSCRIPTIONS_FILE, 'utf-8');
    let data = JSON.parse(content);
    data = data.filter(s => s.id !== subscriptionId);
    await fs.writeFile(SUBSCRIPTIONS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    // Ignore errors
  }
}

/**
 * Loads saved subscriptions from file
 */
export async function loadSubscriptions() {
  try {
    const content = await fs.readFile(SUBSCRIPTIONS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return [];
  }
}

/**
 * Automatically renew subscriptions that are about to expire
 * @param {Client} client - Authenticated Graph client
 * @param {number} hoursBeforeExpiry - Renew if expiring within this many hours
 */
export async function autoRenewSubscriptions(client, hoursBeforeExpiry = 24) {
  const subscriptions = await loadSubscriptions();
  const now = new Date();

  for (const subscription of subscriptions) {
    const expiresAt = new Date(subscription.expirationDateTime);
    const hoursUntilExpiry = (expiresAt - now) / (1000 * 60 * 60);

    if (hoursUntilExpiry < hoursBeforeExpiry && hoursUntilExpiry > 0) {
      try {
        await renewSubscription(client, subscription.id);
      } catch (error) {
        console.error(`Failed to renew subscription ${subscription.id}:`, error.message);
      }
    }
  }
}
