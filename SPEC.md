# Open Opportunity Protocol

**Version 0.1, draft for comment. 10 December 2026.**

An open format for publishing opportunities for young people (scholarships, fellowships, competitions, awards, grants, internships, programmes, conferences), for carrying an applicant's own profile and answers between application tools, and for plugging review tools into the application process with fairness checks built in.

The protocol extends [CommonGrants](https://commongrants.org), the open standard for grant data maintained by the US Department of Health and Human Services (core 0.6.0). It adds what young individual applicants need and CommonGrants does not yet cover. Every Open Opportunity record is a valid CommonGrants record. Anything that reads CommonGrants can read ours.

## Why

A young person looking for a scholarship today searches dozens of sites that copy each other's listings, often with wrong deadlines, sometimes with fees that turn out to be scams. When they apply, they type the same personal statement, the same leadership example and the same contact details into a new form every time, on a platform that keeps the data. When their application is reviewed, more and more of that review is done or assisted by AI that nobody outside the organisation can inspect.

Job postings solved the first problem a decade ago: one shared format (schema.org JobPosting) that any employer can publish and any search engine or tool can read. Opportunities for young people have no equivalent. schema.org has no scholarship or opportunity type and Google shows no rich result for one. CommonGrants covers listings and applications for organisations applying to US public grants. The application platforms that young people actually use are closed.

## Design principles

1. **Build on what exists.** CommonGrants for the data model and API, schema.org for web pages, W3C Verifiable Credentials for proof, Open Referral HSDS for eligibility patterns. Invent only what is missing.
2. **The publisher owns the listing.** The organisation that runs the opportunity publishes the authoritative record. Aggregators read it; they do not become the source of truth.
3. **The applicant owns the profile.** Answers and documents an applicant writes belong to them, travel with them, and are shared with a host only with recorded consent.
4. **Review is inspectable.** A review tool, human or AI, reports what it scored, against which rubric, by which method, and how its scores fall across groups.
5. **No platform in the middle.** Every part works with static files and plain HTTP. No account with us, or anyone, is required to publish, read or apply.

## The three layers

| Layer | What it is | Built on |
|:-|:-|:-|
| 1. Listings | An opportunity record and a public feed | CommonGrants Opportunity, schema.org |
| 2. Applications | A portable applicant profile and application package | CommonGrants Application, Form, FormResponse |
| 3. Review | A review result and fairness report any tool can produce | New in this protocol |

---

## Layer 1: Listings

### 1.1 The opportunity record

An opportunity is a CommonGrants `Opportunity` (see `OpportunityBase` in CommonGrants core) with the custom fields below, declared in the protocol's CommonGrants plugin. Core fields keep their CommonGrants meaning:

| CommonGrants field | Use |
|:-|:-|
| `id` | UUID, stable for the life of the record |
| `title` | The opportunity's name as its organiser writes it |
| `status` | `open`, `closed`, `forecasted`, or `custom` |
| `description` | Plain-language summary, under 120 words |
| `funding` | Award amounts and counts, in `Money` with ISO 4217 currency |
| `keyDates.closeDate` | The application deadline, with `time` where known |
| `acceptedApplicantTypes` | `individual` for opportunities open to people |
| `source` | The organiser's own page for the opportunity |
| `funders` | The organising and funding organisations |

Custom fields (all optional unless marked required):

| Field | Type | Meaning |
|:-|:-|:-|
| `opportunityType` (required) | string | One of `scholarship`, `fellowship`, `competition`, `award`, `grant`, `internship`, `programme`, `conference`, `workshop`, `other` |
| `applyUrl` (required) | string (URL) | Where an applicant starts the application |
| `deadlineTimezone` | string | IANA time zone for `closeDate` (for example `America/Los_Angeles`). Without it, the deadline is read as 23:59 in the organiser's local time |
| `applicationFee` | object (`Money`) | Fee to apply. `{"amount": "0", "currency": "USD"}` means free. Readers SHOULD flag any fee to applicants |
| `fundingLevel` | string | `full`, `partial` or `none`: whether costs of taking part are covered |
| `ageRange` | object | `{"min": 16, "max": 30}`, either bound optional, in years at the deadline |
| `eligibleLocations` | object | `{"global": true}` or `{"countries": ["KE", "NG"], "regions": ["Africa"]}`. Countries are ISO 3166-1 alpha-2 |
| `locationsAreHardEligibility` | boolean | `true` if applicants outside `eligibleLocations` cannot apply, `false` if the list is a preference |
| `benefits` | array of string | What a successful applicant receives, one item per line |
| `audience` | string | Who it is for, in one or two sentences |
| `eligibility` | array of string | Requirements, one per line |
| `languages` | array of string | Languages applications are accepted in, BCP 47 tags |
| `verification` | object | Who last checked the record against the organiser's own source, and when: `{"checkedBy": "Leaders of Today", "checkedAt": "2026-12-09", "method": "organiser-site"}` |

Field names follow CommonGrants custom field conventions: each appears in `customFields` as `{ "name", "fieldType", "value", "description" }`.

### 1.2 The feed

A publisher makes its opportunities available as a JSON document in the CommonGrants paginated response shape:

```json
{
  "status": 200,
  "message": "Success",
  "items": [ /* opportunity records */ ],
  "paginationInfo": { "page": 1, "pageSize": 20, "totalItems": 20, "totalPages": 1 }
}
```

The feed MUST be reachable over HTTPS without authentication. A publisher with an API MAY instead serve CommonGrants' `GET /common-grants/opportunities` route.

**Discovery.** A publisher announces its feed in one of two ways:

- a file at `/.well-known/open-opportunities.json`: `{"protocol": "open-opportunity", "version": "0.1", "feeds": ["https://example.org/opportunities/feed.json"]}`
- a link element on its pages: `<link rel="alternate" type="application/json" title="Open Opportunity feed" href="https://example.org/opportunities/feed.json">`

### 1.3 On web pages

Each opportunity's web page SHOULD embed a schema.org JSON-LD block so that search engines and AI agents that read schema.org understand it. The mapping uses `EducationalOccupationalProgram`, which already carries deadlines and prerequisites, until schema.org has an opportunity type:

| Open Opportunity | schema.org |
|:-|:-|
| `title` | `name` |
| `description` | `description` |
| `keyDates.closeDate` | `applicationDeadline` |
| `funders[0]` | `provider` (Organization) |
| `applyUrl` | `url` |
| `eligibility` | `programPrerequisites` |
| `applicationFee` | `offers` (Offer, `price`, `priceCurrency`) |
| `ageRange` | `typicalAgeRange` |
| `opportunityType` | `additionalType`, using `https://open-opportunity-protocol.github.io/protocol/types.html#<type>` |

The protocol will propose an `Opportunity` type (or a `Scholarship` subtype) to schema.org once the format has published adopters.

---

## Layer 2: Applications

### 2.1 Forms and the shared question bank

A host publishes each application form as a CommonGrants `Form` (a JSON Schema plus an optional UI schema). Most youth applications ask the same dozen questions in different words. The protocol defines a **shared question bank**: stable identifiers for the questions that recur, so an answer written once can be offered again.

| Identifier | Question | Typical limit |
|:-|:-|:-|
| `oo:contact` | Name, email, country of residence, date of birth | n/a |
| `oo:education` | Current school or university, level, expected completion | n/a |
| `oo:statement.short` | Tell us about yourself | 150 words |
| `oo:statement.long` | Personal statement | 500 words |
| `oo:leadership` | Describe a time you led something | 250 words |
| `oo:impact` | What change have you made, and how do you know | 250 words |
| `oo:goals` | What do you want to do next, and how would this help | 250 words |
| `oo:challenge` | Describe a challenge you faced and what you did | 250 words |
| `oo:cv` | CV or resume | file |
| `oo:links` | Portfolio, project or social links | list of URLs |

A form field declares which bank question it corresponds to using CommonGrants' form mapping (`mappingToCommonGrants`), with the bank identifier as the target path under `profile.answers`. A field that maps to a bank question with a different word limit is still a match; the applicant edits the answer to fit.

### 2.2 The applicant profile

The applicant profile is a JSON document the applicant holds: in their browser, on their device, or with a host they choose. It is never the property of a host.

```json
{
  "protocol": "open-opportunity",
  "version": "0.1",
  "type": "ApplicantProfile",
  "updatedAt": "2026-12-10T15:00:00Z",
  "contact": { "name": "...", "email": "...", "countryOfResidence": "KE", "dateOfBirth": "2006-04-02" },
  "education": [ { "institution": "...", "level": "secondary", "expectedCompletion": "2027-06" } ],
  "answers": {
    "oo:statement.short": { "text": "...", "wordCount": 142, "writtenAt": "2026-11-02" },
    "oo:leadership": { "text": "...", "wordCount": 231, "writtenAt": "2026-11-02" }
  },
  "documents": [ { "bankId": "oo:cv", "name": "cv.pdf", "mediaType": "application/pdf", "sha256": "..." } ],
  "credentials": [],
  "consents": [
    { "host": "https://apply.example.org", "opportunityId": "…", "fields": ["contact", "oo:leadership"], "grantedAt": "2026-12-10T15:02:00Z" }
  ]
}
```

- `credentials` holds W3C Verifiable Credentials 2.0 (for example Open Badges 3.0 awards). Version 0.1 does not define how they are checked.
- `consents` records each time the applicant shared part of the profile with a host. A host MUST receive only the fields listed in a consent.

### 2.3 The application package

When an applicant submits, the host stores a CommonGrants `Application` whose `formResponses` hold the answers. The host MUST let the applicant export, at any time, an **application package**: the CommonGrants `Application`, the `Form` it answered, and the profile fields used. The package is a single JSON file. Importing a package into another host that supports the protocol pre-fills every field that maps to the same bank question.

---

## Layer 3: Review

### 3.1 Rubrics

A host publishes the rubric an opportunity is judged on:

```json
{
  "type": "Rubric",
  "opportunityId": "…",
  "criteria": [
    { "id": "impact", "label": "Evidence of impact", "scale": { "min": 1, "max": 5 }, "weight": 0.3, "guidance": "…" }
  ],
  "blindedFields": ["contact.name", "contact.email", "contact.dateOfBirth", "education[].institution"]
}
```

Publishing the rubric to applicants is RECOMMENDED. `blindedFields` lists what reviewers do not see.

### 3.2 Review results

Any review tool, human panel or AI, returns a `ReviewResult` per application:

```json
{
  "type": "ReviewResult",
  "applicationId": "…",
  "rubricId": "…",
  "reviewer": { "kind": "ai", "tool": "example-reviewer", "model": "model-name", "version": "2026-12-01" },
  "scores": [ { "criterionId": "impact", "score": 4, "rationale": "Names a 40-person club the applicant started and its attendance over two terms." } ],
  "total": 3.9,
  "flags": [],
  "humanDecision": { "required": true }
}
```

- `reviewer.kind` is `human`, `ai` or `ai-assisted`. AI and AI-assisted results MUST name the tool and model.
- Every score MUST carry a rationale that quotes or points to the application text it rests on.
- `humanDecision.required: true` means no decision is made on this result without a person.

### 3.3 Fairness report

For each review round, a review tool SHOULD produce a `FairnessReport`: how scores are distributed across groups the host has chosen to monitor, using only data applicants consented to give for that purpose.

```json
{
  "type": "FairnessReport",
  "roundId": "…",
  "groupsMonitored": ["countryIncomeLevel", "firstGenerationStudent", "applicationLanguage"],
  "byGroup": [
    { "group": "applicationLanguage", "value": "non-native-english", "count": 212, "meanTotal": 3.1, "shortlistRate": 0.08 },
    { "group": "applicationLanguage", "value": "native-english", "count": 388, "meanTotal": 3.4, "shortlistRate": 0.12 }
  ],
  "checks": [
    { "id": "shortlist-ratio", "rule": "four-fifths", "result": "flag", "detail": "Shortlist rate for non-native English applicants is 0.67 of the highest group." }
  ]
}
```

Version 0.1 defines one check, the **four-fifths rule** (a group's selection rate below 80 percent of the highest group's is flagged), because it is widely understood and simple to compute. A flag is a prompt for human review, not a finding of bias. Later versions will add checks for score drift between reviewers and for AI and human score disagreement.

---

## Conformance

- A **publisher** conforms if its feed validates against the CommonGrants `Opportunity` schema with this protocol's plugin, and every record carries `opportunityType` and `applyUrl`.
- A **host** conforms if it publishes its forms with bank mappings, accepts application packages, and lets applicants export theirs.
- A **review tool** conforms if it emits `ReviewResult` records with rationales and, for AI, named models.

## Open questions for 0.2

1. Should the question bank be governed separately, so organisations can propose questions?
2. How should hosts verify Verifiable Credentials in a profile without a central registry?
3. Which fairness checks beyond four-fifths are robust for small cohorts (under 100 applicants)?
4. Should the protocol live as a CommonGrants plugin in their catalogue, a separate specification, or both?

## Licence

This specification is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code in this repository is licensed under the Apache License 2.0. CommonGrants is in the public domain (CC0).
