class BoardService {
  constructor(client, project, team) {
    this.client = client;
    this.project = project;
    this.team = team;
  }

  /**
   * Get list of all boards for the team
   */
  async getBoards() {
    const path = `/${this.project}/${this.team}/_apis/work/boards`;
    return await this.client.get(path, '7.1-preview.1');
  }

  /**
   * Get columns for a specific board
   */
  async getBoardColumns(boardId) {
    const path = `/${this.project}/${this.team}/_apis/work/boards/${boardId}/columns`;
    return await this.client.get(path, '7.1-preview.1');
  }

  /**
   * Update board columns
   * @param {string} boardId - The ID of the board
   * @param {Array} columns - Array of column objects with id and name properties
   * Example: [{ "id": "Doing", "name": "In Progress" }, { "id": "Done", "name": "Complete" }]
   */
  async updateBoardColumns(boardId, columns) {
    const path = `/${this.project}/${this.team}/_apis/work/boards/${boardId}/columns`;
    return await this.client.put(path, columns, '7.1-preview.1');
  }

  /**
   * Get board rows
   */
  async getBoardRows(boardId) {
    const path = `/${this.project}/${this.team}/_apis/work/boards/${boardId}/rows`;
    return await this.client.get(path, '7.1-preview.1');
  }
}

module.exports = BoardService;
