# Open Opportunity Protocol

An open format for opportunities for young people (scholarships, fellowships, competitions, awards, grants, internships, programmes) and the applications to them. Built on [CommonGrants](https://commongrants.org).

**Status: version 0.1, draft for comment.** Read the [specification](SPEC.md) or try the [demo](https://open-opportunity-protocol.github.io/protocol/).

## What it does

1. **Listings.** An organisation publishes its opportunities once, in one format, as a public feed. Any website, search engine or AI agent can read it. Records carry what young applicants need to know and generic grant formats leave out: age range, where applicants can be based, whether there is a fee to apply, and when the listing was last checked against the organiser's own site.
2. **Applications.** An applicant keeps their own profile: contact details, education, and answers to the questions every application asks. When they apply somewhere new, answers to the same shared questions fill in for them. They can export their application and take it to another host.
3. **Review.** Any review tool, human or AI, reports a score per published criterion with a rationale and the model it used, and checks how the shortlist falls across groups so a person can look at uneven results.

## How it relates to CommonGrants

[CommonGrants](https://github.com/HHS/simpler-grants-protocol), maintained by the US Department of Health and Human Services, is an open standard for grant listings and applications, used by Simpler.Grants.gov and several US states. It is built for organisations applying for public grants. This protocol is a CommonGrants plugin: every Open Opportunity record is a valid CommonGrants record, with custom fields for youth and individual applicants. It adds the applicant-owned profile and the review layer, which CommonGrants does not define.

## Try it

- **Demo:** [open-opportunity-protocol.github.io/protocol](https://open-opportunity-protocol.github.io/protocol/) reads a live feed of 20 opportunities, carries a profile you own between two applications, and shows a review record and a fairness check.
- **Validate a feed:**

```bash
npm install
npm run validate                       # checks examples/feed.json
node scripts/validate.mjs path/to/feed.json
```

The validator checks each record against CommonGrants core and against this protocol's fields.

## What's here

| Path | What it is |
|:-|:-|
| `SPEC.md` | The specification |
| `src/plugin.mjs` | The CommonGrants plugin declaring the protocol's custom fields |
| `scripts/validate.mjs` | Validates a feed |
| `examples/` | A sample feed of 20 real opportunities, plus an example profile, rubric, review result, fairness report and discovery file |
| `docs/` | The demo page and the list of opportunity types, served by GitHub Pages |

## Sample data

The 20 listings in the sample feed are real opportunities, open when this repository was published, from [Leaders of Today](https://www.leadersoftoday.com), the first publisher of the format. Their text is © Leaders of Today and is shared for testing and demonstration; see [examples/SAMPLE-DATA.md](examples/SAMPLE-DATA.md). Always confirm details with the organiser before applying. The profile, review and fairness examples use invented data.

## Contributing

This is an early draft. Open an issue to comment on the specification, propose a field, or say you would like to publish or read a feed.

## Licence

Specification and examples: [CC BY 4.0](LICENSE-SPEC.md), except the sample listings. Code: [Apache 2.0](LICENSE).
