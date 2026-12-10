// The Open Opportunity Protocol as a CommonGrants plugin: the custom fields it adds to Opportunity.
import { z } from "zod";
import { definePlugin } from "@common-grants/sdk/extensions";

const Money = z.object({ amount: z.string(), currency: z.string().length(3) });

export const OPPORTUNITY_TYPES = [
  "scholarship", "fellowship", "competition", "award", "grant",
  "internship", "programme", "conference", "workshop", "other",
];

export const opportunityFields = {
  opportunityType: { fieldType: "string", value: z.enum(OPPORTUNITY_TYPES), description: "Kind of opportunity" },
  applyUrl: { fieldType: "string", value: z.string().url(), description: "Where an applicant starts the application" },
  deadlineTimezone: { fieldType: "string", description: "IANA time zone for keyDates.closeDate" },
  applicationFee: { fieldType: "object", value: Money, description: "Fee to apply; amount 0 means free" },
  fundingLevel: { fieldType: "string", value: z.enum(["full", "partial", "none"]), description: "Whether costs of taking part are covered" },
  ageRange: { fieldType: "object", value: z.object({ min: z.number().int().optional(), max: z.number().int().optional() }), description: "Age in years at the deadline" },
  eligibleLocations: {
    fieldType: "object",
    value: z.object({ global: z.boolean().optional(), countries: z.array(z.string().length(2)).optional(), regions: z.array(z.string()).optional() }),
    description: "Where applicants may be based",
  },
  locationsAreHardEligibility: { fieldType: "boolean", description: "True if applicants outside eligibleLocations cannot apply" },
  benefits: { fieldType: "array", value: z.array(z.string()), description: "What a successful applicant receives" },
  audience: { fieldType: "string", description: "Who it is for" },
  eligibility: { fieldType: "array", value: z.array(z.string()), description: "Requirements, one per line" },
  languages: { fieldType: "array", value: z.array(z.string()), description: "Languages applications are accepted in (BCP 47)" },
  verification: {
    fieldType: "object",
    value: z.object({ checkedBy: z.string(), checkedAt: z.string(), method: z.string() }),
    description: "Who last checked the record against the organiser's own source, and when",
  },
};

export const plugin = definePlugin({
  meta: { name: "open-opportunity", version: "0.1.0", sourceSystem: "open-opportunity-protocol", capabilities: ["customFields"] },
  schemas: { Opportunity: { customFields: opportunityFields } },
});

export const REQUIRED_CUSTOM_FIELDS = ["opportunityType", "applyUrl"];
