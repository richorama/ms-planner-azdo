import express from "express";
import dotenv from "dotenv";
import { createIssue } from "./issueService.js";
import { getProject, addItemToProject, getOrCreateProject } from "./projectService.js";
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
  try {
    console.log("\n🚀 Running GitHub Projects demo...\n");
    
    console.log("📋 Fetching or creating project...");
    const project = await getOrCreateProject(GITHUB_OWNER, Number(GITHUB_PROJECT_NUMBER), "GitHub Automation Demo");
    console.log(`✅ Project: ${project.title} (ID: ${project.id})`);
    
    console.log("\n➕ Creating issue...");
    const issue = await createIssue(GITHUB_OWNER, GITHUB_REPO, "Demo Issue");
    console.log(`✅ Issue created: ${issue.html_url}`);
    
    console.log("\n🔗 Adding issue to project...");
    const itemId = await addItemToProject(project.id, issue.node_id);
    console.log(`✅ Added to project (Item ID: ${itemId})`);
    
    console.log("\n✨ Demo completed successfully!\n");

    res.json({
      message: "Demo run completed",
      project: project.title,
      issue: issue.html_url,
      projectItemId: itemId
    });
  } catch (error) {
    console.error("❌ Error:", error);
    res.status(500).json({
      error: error.message,
      details: error.response?.data || error
    });
  }
});

app.post("/webhook", handleWebhook(WEBHOOK_SECRET));

app.get("/events", (_, res) => {
  res.json(getEvents());
});

app.get("/health", (_, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3000;

async function runDemoAutomatically() {
  try {
    console.log("\n🚀 Running GitHub Projects demo automatically...\n");
    
    console.log("📋 Fetching or creating project...");
    const project = await getOrCreateProject(GITHUB_OWNER, Number(GITHUB_PROJECT_NUMBER), "GitHub Automation Demo");
    console.log(`✅ Project: ${project.title} (ID: ${project.id})`);
    
    console.log("\n➕ Creating issue...");
    const issue = await createIssue(GITHUB_OWNER, GITHUB_REPO, `Demo Issue - ${new Date().toISOString()}`);
    console.log(`✅ Issue created: ${issue.html_url}`);
    
    console.log("\n🔗 Adding issue to project...");
    const itemId = await addItemToProject(project.id, issue.node_id);
    console.log(`✅ Added to project (Item ID: ${itemId})`);
    
    console.log("\n✨ Demo completed successfully!\n");
  } catch (error) {
    console.error("❌ Demo error:", error.message);
    if (error.errors) {
      console.error("Details:", error.errors);
    }
  }
}

app.listen(PORT, () => {
  console.log(`\n🌐 Server running on http://localhost:${PORT}`);
  console.log(`   POST /run-demo     - Run the demo flow`);
  console.log(`   POST /webhook      - Receive GitHub webhooks`);
  console.log(`   GET  /events       - View received events`);
  console.log(`   GET  /health       - Health check\n`);
  
  // Run demo automatically after server starts
  setTimeout(runDemoAutomatically, 1000);
});
