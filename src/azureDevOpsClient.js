const axios = require('axios');

class AzureDevOpsClient {
  constructor(org, project, team, pat) {
    this.org = org;
    this.project = project;
    this.team = team;
    this.pat = pat;
    this.baseUrl = `https://dev.azure.com/${org}`;
    
    // Create Basic Auth token from PAT
    const authToken = Buffer.from(`:${pat}`).toString('base64');
    
    this.client = axios.create({
      headers: {
        'Authorization': `Basic ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Make a GET request to Azure DevOps API
   */
  async get(path, apiVersion = '7.1-preview.1') {
    const url = `${this.baseUrl}${path}`;
    const separator = path.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}api-version=${apiVersion}`;
    
    try {
      const response = await this.client.get(fullUrl);
      return response.data;
    } catch (error) {
      console.error(`GET ${fullUrl} failed:`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Make a POST request to Azure DevOps API
   */
  async post(path, data, apiVersion = '7.1-preview.1', contentType = 'application/json') {
    const url = `${this.baseUrl}${path}`;
    const separator = path.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}api-version=${apiVersion}`;
    
    try {
      const response = await this.client.post(fullUrl, data, {
        headers: {
          'Content-Type': contentType
        }
      });
      return response.data;
    } catch (error) {
      console.error(`POST ${fullUrl} failed:`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Make a PATCH request to Azure DevOps API
   */
  async patch(path, data, apiVersion = '7.1-preview.1', contentType = 'application/json') {
    const url = `${this.baseUrl}${path}`;
    const separator = path.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}api-version=${apiVersion}`;
    
    try {
      const response = await this.client.patch(fullUrl, data, {
        headers: {
          'Content-Type': contentType
        }
      });
      return response.data;
    } catch (error) {
      console.error(`PATCH ${fullUrl} failed:`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Make a PUT request to Azure DevOps API
   */
  async put(path, data, apiVersion = '7.1-preview.1') {
    const url = `${this.baseUrl}${path}`;
    const separator = path.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}api-version=${apiVersion}`;
    
    try {
      const response = await this.client.put(fullUrl, data);
      return response.data;
    } catch (error) {
      console.error(`PUT ${fullUrl} failed:`, error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Make a DELETE request to Azure DevOps API
   */
  async delete(path, apiVersion = '7.1-preview.1') {
    const url = `${this.baseUrl}${path}`;
    const separator = path.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}api-version=${apiVersion}`;
    
    try {
      const response = await this.client.delete(fullUrl);
      return response.data;
    } catch (error) {
      console.error(`DELETE ${fullUrl} failed:`, error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = AzureDevOpsClient;
