
# 📘 **Azure DevOps Boards Automation Demo**

## 🎯 **Goal**

Build a small demo app showing how to:

1. **Create and update Azure Boards** (columns, rows, settings)
2. **Create and update work items on a board**
3. **Subscribe to change events** (work-item created/updated)
4. **Receive events via a webhook endpoint**
5. **Display recent board activity**

Target stack: **Node.js** or **C# (.NET 8)** — developer’s choice.
Use **Azure DevOps REST API**.

---

## 🏗️ **Architecture**

* **Backend API**

  * Handles board management
  * Creates/updates work items
  * Registers service-hook (webhook) subscriptions
  * Serves a `/events` endpoint to receive Azure DevOps change notifications
  * Stores events in a simple in-memory list
* **Frontend UI (optional)**

  * Shows board details
  * Shows incoming events in real time (or on refresh)

---

## 🔐 **Configuration**

Use environment variables:

```
AZURE_DEVOPS_ORG=
AZURE_DEVOPS_PROJECT=
AZURE_DEVOPS_TEAM=
AZURE_DEVOPS_PAT=
WEBHOOK_URL=   # Public URL for incoming events (e.g. ngrok)
```

PAT must have:

* Work Items (Read & Write)
* Service Hooks (Manage)
* Project & Team (Read)

---

## ✅ **Features to implement**

---

### **1. Get Board Structure**

Endpoint:
`GET https://dev.azure.com/{org}/{project}/{team}/_apis/work/boards?api-version=7.1-preview.1`

Demo requirements:

* Fetch list of boards
* Fetch columns via:
  `GET _apis/work/boards/{boardId}/columns`
* Render to console/UI

---

### **2. Update Board Columns**

Use:
`PATCH _apis/work/boards/{boardId}/columns`

Demo action:

* Rename a column
* Add a new column (if not supported, reorder existing ones)

Payload sample Copilot should generate:

```
[
  { "id": "Doing", "name": "In Progress" },
  { "id": "Done", "name": "Complete" }
]
```

---

### **3. Create a Work Item**

Use:
`POST _apis/wit/workitems/$Task?api-version=7.1-preview.3`

JSON Patch body (Copilot must generate):

```
[
  { "op": "add", "path": "/fields/System.Title", "from": null, "value": "Demo task" },
  { "op": "add", "path": "/fields/System.State", "value": "To Do" }
]
```

Demo requirement:

* Create a new task
* Update the task (change column/state)
* Print result

---

### **4. Subscribe to Webhook Events**

Use:
`POST _apis/hooks/subscriptions`

Demo subscription:

* Event type: `workitem.updated`
* Publisher: `azureDevOps`
* Consumer: `webHooks`
* Target URL: `WEBHOOK_URL`

Payload Copilot should produce:

```
{
  "publisherId": "tfs",
  "eventType": "workitem.updated",
  "consumerId": "webHooks",
  "consumerActionId": "httpRequest",
  "publisherInputs": {
    "projectId": "<project-id>"
  },
  "consumerInputs": {
    "url": "<WEBHOOK_URL>"
  }
}
```

---

### **5. Webhook Receiver**

Implement endpoint:

```
POST /events
```

Requirements:

* Validate payload signature (optional)
* Store events in memory
* Log work item id + changed fields
* Return 200

---

### **6. Simple Activity Viewer**

Expose endpoint:

```
GET /events
```

Return the last 50 events (JSON).

Optionally add a small frontend that polls `/events`.

---

## 🧪 **Demo Flow**

When running the demo:

1. Start server
2. Register webhook subscription (if not already registered)
3. Fetch board layout
4. Update a column
5. Create a task
6. Update the task state
7. View events arriving at `/events` in real time

This gives a complete end-to-end automation demo.

---

## 📦 **Project structure (suggested)**

```
/src
  index.js or Program.cs
  azureDevOpsClient.(js|cs)
  boardService.(js|cs)
  workItemService.(js|cs)
  webhookService.(js|cs)
  eventStore.(js|cs)
```

---

## 🧩 **What Copilot should generate**

* REST client wrapper with PAT Basic Auth
* Methods:

  * `getBoards()`
  * `getBoardColumns(boardId)`
  * `updateBoardColumns(boardId, cols)`
  * `createWorkItem(type, fields)`
  * `updateWorkItem(id, fields)`
  * `createWebhookSubscription(eventType)`
* Express/.NET minimal API server
* `/events` POST + GET endpoints
* Run script in `npm start` or `dotnet run`

---
