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
  return result.data?.user?.projectV2;
}

export async function createProject(owner, title) {
  // Get the owner's ID first
  const ownerQuery = `
    query($owner: String!) {
      user(login: $owner) {
        id
      }
    }
  `;
  
  const ownerResult = await ghGraphQL(ownerQuery, { owner });
  
  if (!ownerResult.data?.user?.id) {
    throw new Error(`Could not find user: ${owner}`);
  }
  
  const ownerId = ownerResult.data.user.id;

  // Create the project
  const mutation = `
    mutation($ownerId: ID!, $title: String!) {
      createProjectV2(input: { ownerId: $ownerId, title: $title }) {
        projectV2 {
          id
          title
          number
        }
      }
    }
  `;
  
  const result = await ghGraphQL(mutation, { ownerId, title });
  
  if (!result.data?.createProjectV2?.projectV2) {
    console.error("GraphQL response:", JSON.stringify(result, null, 2));
    throw new Error("Failed to create project: " + (result.errors?.[0]?.message || "Unknown error"));
  }
  
  return result.data.createProjectV2.projectV2;
}

export async function getOrCreateProject(owner, number, title = "Automated Project") {
  let project = await getProject(owner, number);
  
  if (!project) {
    console.log(`📋 Project #${number} not found, attempting to create...`);
    try {
      project = await createProject(owner, title);
      console.log(`✅ Created project: ${project.title} (#${project.number})`);
      console.log(`   Update your .env with GITHUB_PROJECT_NUMBER=${project.number}`);
    } catch (error) {
      console.error(`❌ Cannot create project: ${error.message}`);
      console.log(`\n💡 Please create a GitHub Project manually:`);
      console.log(`   1. Go to https://github.com/${owner}?tab=projects`);
      console.log(`   2. Click "New project"`);
      console.log(`   3. Choose a template or start from scratch`);
      console.log(`   4. Note the project number from the URL`);
      console.log(`   5. Update GITHUB_PROJECT_NUMBER in your .env file\n`);
      throw new Error(`Project #${number} not found and cannot be created automatically`);
    }
  }
  
  return project;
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
