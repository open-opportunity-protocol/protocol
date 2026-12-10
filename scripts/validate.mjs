// Checks a feed against the CommonGrants Opportunity schema extended with this protocol's fields.
// Usage: node scripts/validate.mjs [feed.json]
import { readFileSync } from "node:fs";
import { plugin, REQUIRED_CUSTOM_FIELDS } from "../src/plugin.mjs";
import { OpportunityBaseSchema } from "@common-grants/sdk/schemas";

const file = process.argv[2] || "examples/feed.json";
const feed = JSON.parse(readFileSync(file, "utf8"));
const schema = plugin.schemas.Opportunity;
const extended = schema.commonSchema ?? schema;
let failures = 0;
for (const item of feed.items) {
  const problems = [];
  const base = OpportunityBaseSchema.safeParse(item);
  if (!base.success) problems.push(...base.error.issues.map((i) => `CommonGrants: ${i.path.join(".")} ${i.message}`));
  const ext = extended.safeParse(item);
  if (!ext.success) problems.push(...ext.error.issues.map((i) => `Open Opportunity: ${i.path.join(".")} ${i.message}`));
  for (const f of REQUIRED_CUSTOM_FIELDS) if (!item.customFields?.[f]) problems.push(`Open Opportunity: missing required field ${f}`);
  if (problems.length) { failures++; console.log(`FAIL ${item.title}\n  ${problems.join("\n  ")}`); }
}
console.log(`${feed.items.length - failures} of ${feed.items.length} records valid (CommonGrants core + Open Opportunity 0.1)`);
process.exit(failures ? 1 : 0);
