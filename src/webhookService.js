class WebhookService {
  constructor(client, project) {
    this.client = client;
    this.project = project;
  }

  /**
   * Create a webhook subscription for work item events
   * @param {string} eventType - Event type (e.g., 'workitem.created', 'workitem.updated')
   * @param {string} webhookUrl - URL where events will be sent
   * @param {string} projectId - Project ID (optional, will filter events to this project)
   */
  async createWebhookSubscription(eventType, webhookUrl, projectId = null) {
    const path = '/_apis/hooks/subscriptions';
    
    const subscription = {
      publisherId: 'tfs',
      eventType: eventType,
      consumerId: 'webHooks',
      consumerActionId: 'httpRequest',
      publisherInputs: {},
      consumerInputs: {
        url: webhookUrl
      }
    };

    // Add project filter if projectId is provided
    if (projectId) {
      subscription.publisherInputs.projectId = projectId;
    }

    return await this.client.post(path, subscription, '7.1-preview.1');
  }

  /**
   * Get all webhook subscriptions
   */
  async getSubscriptions() {
    const path = '/_apis/hooks/subscriptions';
    return await this.client.get(path, '7.1-preview.1');
  }

  /**
   * Get a specific subscription by ID
   */
  async getSubscription(subscriptionId) {
    const path = `/_apis/hooks/subscriptions/${subscriptionId}`;
    return await this.client.get(path, '7.1-preview.1');
  }

  /**
   * Delete a webhook subscription
   */
  async deleteSubscription(subscriptionId) {
    const path = `/_apis/hooks/subscriptions/${subscriptionId}`;
    return await this.client.delete(path, '7.1-preview.1');
  }

  /**
   * Get project ID by project name
   */
  async getProjectId(projectName) {
    const path = `/_apis/projects/${projectName}`;
    const project = await this.client.get(path, '7.1-preview.1');
    return project.id;
  }
}

module.exports = WebhookService;
