class WorkItemService {
  constructor(client, project) {
    this.client = client;
    this.project = project;
  }

  /**
   * Create a new work item
   * @param {string} type - Work item type (e.g., 'Task', 'Bug', 'User Story')
   * @param {Object} fields - Key-value pairs of field paths and values
   * Example: { 'System.Title': 'Demo task', 'System.State': 'To Do', 'System.Description': 'Task description' }
   */
  async createWorkItem(type, fields) {
    const path = `/${this.project}/_apis/wit/workitems/$${type}`;
    
    // Convert fields object to JSON Patch format
    const patchDocument = Object.entries(fields).map(([path, value]) => ({
      op: 'add',
      path: `/fields/${path}`,
      from: null,
      value: value
    }));

    return await this.client.post(
      path,
      patchDocument,
      '7.1-preview.3',
      'application/json-patch+json'
    );
  }

  /**
   * Update an existing work item
   * @param {number} id - Work item ID
   * @param {Object} fields - Key-value pairs of field paths and values to update
   */
  async updateWorkItem(id, fields) {
    const path = `/${this.project}/_apis/wit/workitems/${id}`;
    
    // Convert fields object to JSON Patch format
    const patchDocument = Object.entries(fields).map(([path, value]) => ({
      op: 'replace',
      path: `/fields/${path}`,
      value: value
    }));

    return await this.client.patch(
      path,
      patchDocument,
      '7.1-preview.3',
      'application/json-patch+json'
    );
  }

  /**
   * Get a work item by ID
   */
  async getWorkItem(id) {
    const path = `/${this.project}/_apis/wit/workitems/${id}`;
    return await this.client.get(path, '7.1-preview.3');
  }

  /**
   * Get multiple work items by IDs
   */
  async getWorkItems(ids) {
    const idsParam = ids.join(',');
    const path = `/${this.project}/_apis/wit/workitems?ids=${idsParam}`;
    return await this.client.get(path, '7.1-preview.3');
  }
}

module.exports = WorkItemService;
