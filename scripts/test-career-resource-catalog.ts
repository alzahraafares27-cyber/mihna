import {
  CAREER_RESOURCE_CATALOG,
} from "../src/lib/ai/career-resources/catalog";

import {
  validateResourceCatalog,
} from "../src/lib/ai/career-resources/validation";

const issues = validateResourceCatalog(CAREER_RESOURCE_CATALOG);

console.log("=== Career Resource Catalog Validation ===");
console.log(`Catalog version: ${CAREER_RESOURCE_CATALOG.version}`);
console.log(`Total resources: ${CAREER_RESOURCE_CATALOG.resources.length}`);
console.log(`Total issues: ${issues.length}`);

if (issues.length > 0) {
  console.error("\nValidation issues:");

  for (const issue of issues) {
    console.error(
      `[${issue.resourceId}] ${issue.field}: ${issue.message}`
    );
  }

  process.exitCode = 1;
} else {
  console.log("\nAll resources passed structural validation.");
}