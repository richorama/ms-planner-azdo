# 📦 **GitHub Projects Automation Demo (JavaScript)**

## 🛠️ **Project Structure**

```
/src
  server.js
  github.js
  projectService.js
  issueService.js
  webhook.js
  eventStore.js
.env
package.json
```

---

# 📁 **package.json**

```json
{
  "name": "github-projects-demo",
  "version": "1.0.0",
  "type": "module",
  "dependencies": {
    "express": "^4.18.2",
    "crypto": "0.0.1-security",
    "node-fetch": "^3.3.2",
    "dotenv": "^16.4.5"
  },
  "scripts": {
    "start": "node src/server.js"
  }
}
```

---

# 🧩 **src/github.js**

Simple GitHub API wrapper (REST + GraphQL).

```js
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const token = process.env.GITHUB_TOKEN;

export async function ghGraphQL(query, variables = {}) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });
  return res.json();
}

export async function ghRest(path, method = "GET", body) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return res.json();
}
```

---

# 🧩 **src/projectService.js**

```js
import { ghGraphQL } from "./github.js";

export async function getProject(owner, number) {
  const query = `
    query($owner: String!, $number: Int!) {
      user(login: $owner) {
        projectV2(number: $number) {
          id
          title
        }
      }
    }
  `;

  const result = await ghGraphQL(query, { owner, number });
  return result.data.user.projectV2;
}

export async function addItemToProject(projectId, contentId) {
  const query = `
    mutation($projectId: ID!, $contentId: ID!) {
      addProjectV2ItemById(
        input: { projectId: $projectId, contentId: $contentId }
      ) {
        item {
          id
        }
      }
    }
  `;
  const result = await ghGraphQL(query, { projectId, contentId });
  return result.data.addProjectV2ItemById.item.id;
}

export async function updateProjectField(itemId, fieldId, value) {
  const mutation = `
    mutation($itemId: ID!, $fieldId: ID!, $value: String!) {
      updateProjectV2ItemFieldValue(
        input: {
          projectId: $itemId,
          fieldId: $fieldId,
          value: { singleSelectValue: { name: $value } }
        }
      ) {
        projectV2Item {
          id
        }
      }
    }
  `;
  return ghGraphQL(mutation, { itemId, fieldId, value });
}
```

---

# 🧩 **src/issueService.js**

```js
import { ghRest } from "./github.js";

export async function createIssue(owner, repo, title) {
  return ghRest(`/repos/${owner}/${repo}/issues`, "POST", { title });
}
```

---

# 🧩 **src/eventStore.js**

```js
let events = [];

export function addEvent(evt) {
  events.push({
    ts: new Date().toISOString(),
    event: evt
  });

  if (events.length > 50) events = events.slice(-50);
}

export function getEvents() {
  return events;
}
```

---

# 🧩 **src/webhook.js**

```js
import crypto from "crypto";
import { addEvent } from "./eventStore.js";

export function verifySignature(secret, payload, signature) {
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return signature === `sha256=${hmac}`;
}

export function handleWebhook(secret) {
  return (req, res) => {
    const signature = req.headers["x-hub-signature-256"];
    const raw = JSON.stringify(req.body);

    if (!verifySignature(secret, raw, signature)) {
      return res.status(401).send("Invalid signature");
    }

    addEvent({
      type: req.headers["x-github-event"],
      body: req.body
    });

    res.sendStatus(200);
  };
}
```

---

# 🧩 **src/server.js**

```js
import express from "express";
import dotenv from "dotenv";
import { createIssue } from "./issueService.js";
import { getProject, addItemToProject } from "./projectService.js";
import { getEvents } from "./eventStore.js";
import { handleWebhook } from "./webhook.js";

dotenv.config();
const app = express();
app.use(express.json({ verify: (req, _, buf) => (req.rawBody = buf) }));

const {
  GITHUB_OWNER,
  GITHUB_REPO,
  GITHUB_PROJECT_NUMBER,
  WEBHOOK_SECRET
} = process.env;

app.post("/run-demo", async (req, res) => {
  const project = await getProject(GITHUB_OWNER, Number(GITHUB_PROJECT_NUMBER));
  const issue = await createIssue(GITHUB_OWNER, GITHUB_REPO, "Demo Issue");
  const itemId = await addItemToProject(project.id, issue.node_id);

  res.json({
    message: "Demo run completed",
    project: project.title,
    issue: issue.html_url,
    projectItemId: itemId
  });
});

app.post("/webhook", handleWebhook(WEBHOOK_SECRET));

app.get("/events", (_, res) => {
  res.json(getEvents());
});

app.listen(3000, () => console.log("Server running on :3000"));
```

---

# 🧪 **How to Run**

```
npm install
cp .env.example .env
# fill in GitHub token + webhook secret + repo + project number
npm start
```

Expose webhook publicly:

```
npx ngrok http 3000
```

Add webhook in GitHub repo → URL: `https://<ngrok>/webhook`

