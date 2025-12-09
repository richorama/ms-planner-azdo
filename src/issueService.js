import { ghRest } from "./github.js";

export async function createIssue(owner, repo, title) {
  return ghRest(`/repos/${owner}/${repo}/issues`, "POST", { title });
}
