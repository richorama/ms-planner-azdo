import fs from 'fs/promises';
import path from 'path';

const DELTA_LINK_FILE = 'delta-link.json';

/**
 * Creates a new Microsoft List
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listName - Name for the new list
 * @returns {Promise<Object>} Created list object
 */
export async function createList(client, siteId, listName) {
  console.log(`Creating list "${listName}"...`);

  const list = {
    displayName: listName,
    list: {
      template: 'genericList'
    },
    columns: [
      {
        name: 'Status',
        choice: {
          allowTextEntry: false,
          choices: ['Not Started', 'In Progress', 'Completed', 'Blocked'],
          displayAs: 'dropDownMenu'
        }
      },
      {
        name: 'Priority',
        choice: {
          allowTextEntry: false,
          choices: ['Low', 'Medium', 'High', 'Critical'],
          displayAs: 'dropDownMenu'
        }
      },
      {
        name: 'Description',
        text: {
          allowMultipleLines: true,
          maxLength: 1000
        }
      }
    ]
  };

  const result = await client
    .api(`/sites/${siteId}/lists`)
    .post(list);

  console.log(`✓ List created: ${result.displayName} (ID: ${result.id})\n`);
  return result;
}

/**
 * Adds an item to a Microsoft List
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listId - List ID
 * @param {Object} fields - Field values for the new item
 * @returns {Promise<Object>} Created item object
 */
export async function addListItem(client, siteId, listId, fields) {
  console.log('Adding list item...');

  const item = {
    fields: fields
  };

  const result = await client
    .api(`/sites/${siteId}/lists/${listId}/items`)
    .post(item);

  console.log(`✓ Item added (ID: ${result.id})\n`);
  return result;
}

/**
 * Updates an existing list item
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listId - List ID
 * @param {string} itemId - Item ID to update
 * @param {Object} fields - Field values to update
 * @returns {Promise<Object>} Updated item fields
 */
export async function updateListItem(client, siteId, listId, itemId, fields) {
  console.log(`Updating item ${itemId}...`);

  const result = await client
    .api(`/sites/${siteId}/lists/${listId}/items/${itemId}/fields`)
    .patch(fields);

  console.log(`✓ Item ${itemId} updated\n`);
  return result;
}

/**
 * Fetches changes using delta queries
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listId - List ID
 * @param {string} deltaLink - Optional delta link from previous query
 * @returns {Promise<Object>} Object containing items and new deltaLink
 */
export async function getListDelta(client, siteId, listId, deltaLink = null) {
  console.log('Fetching list delta...');

  let url;
  if (deltaLink) {
    console.log('Using saved delta link...');
    // Extract the path from the full URL
    url = deltaLink.replace('https://graph.microsoft.com/v1.0', '');
  } else {
    console.log('Performing initial delta query...');
    url = `/sites/${siteId}/lists/${listId}/items/delta`;
  }

  const response = await client
    .api(url)
    .get();

  const newDeltaLink = response['@odata.deltaLink'];
  const items = response.value || [];

  console.log(`✓ Found ${items.length} changed item(s)`);
  if (newDeltaLink) {
    console.log(`✓ New delta link obtained\n`);
    await saveDeltaLink(listId, newDeltaLink);
  }

  return {
    items,
    deltaLink: newDeltaLink
  };
}

/**
 * Saves delta link to file
 */
async function saveDeltaLink(listId, deltaLink) {
  try {
    let data = {};
    try {
      const content = await fs.readFile(DELTA_LINK_FILE, 'utf-8');
      data = JSON.parse(content);
    } catch (err) {
      // File doesn't exist yet
    }
    data[listId] = deltaLink;
    await fs.writeFile(DELTA_LINK_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving delta link:', error.message);
  }
}

/**
 * Loads delta link from file
 */
export async function loadDeltaLink(listId) {
  try {
    const content = await fs.readFile(DELTA_LINK_FILE, 'utf-8');
    const data = JSON.parse(content);
    return data[listId] || null;
  } catch (err) {
    return null;
  }
}

/**
 * Gets a specific list item
 * @param {Client} client - Authenticated Graph client
 * @param {string} siteId - SharePoint site ID
 * @param {string} listId - List ID
 * @param {string} itemId - Item ID
 * @returns {Promise<Object>} List item
 */
export async function getListItem(client, siteId, listId, itemId) {
  const result = await client
    .api(`/sites/${siteId}/lists/${listId}/items/${itemId}`)
    .expand('fields')
    .get();

  return result;
}
