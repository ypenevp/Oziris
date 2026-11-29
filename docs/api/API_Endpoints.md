# Oziris — API Endpoints

REST API reference for the Oziris backend (Spring Boot).

## General Conventions

### Host & Port

`http://127.0.0.1:7070`

Port configured by `SPRING_PORT` in `.env`.

### API Base Path

`/api/v1` — all application routes use this prefix. Append the full endpoint path to the host. Management routes use `/actuator` instead. Framework-internal error dispatch and implicit HEAD/OPTIONS handling are not separate application endpoints.

- JSON requests use `Content-Type: application/json`; JSON responses are standard unless explicitly stated otherwise.
- `Date` uses `YYYY-MM-DD`; timestamps (`Instant`) use ISO 8601 UTC.
- `Required` describes fields necessary for a successful request, not merely the presence of DTO validation annotations.
- Example IDs, tokens, documents, and rules are illustrative fixtures, not live data or legal determinations. Examples show successful response bodies only.

### Roles

| Role       | Permissions                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| `USER`     | Default registration role; can access authenticated endpoints that have no role restriction.                              |
| `ADMIN`    | Authenticated endpoints plus user administration, protected profile corrections, data collection, and manual rule review. |
| `REVIEWER` | Defined role; can access authenticated endpoints without role restrictions; no reviewer-only permission is implemented.   |

### Authentication

- JWT access token: send `Authorization: Bearer <accessToken>` in the request header when **JWT Required?** is **Yes**.
- Access tokens are signed and valid for one hour. Authentication checks that the user exists, is active and has a verified email; authorization uses the current database role.
- Refresh tokens are UUID strings returned by login and refresh. Each refresh replaces the token; lifetime is configured by `REFRESH_EXPIRES_DAYS`. No access token is needed for refresh or logout.
- Sessions are stateless and CSRF protection is disabled. The common authorization header is not repeated in endpoint parameter tables. `None` under Required Role means no specific role is required.

### Error Responses

The application exception handler and authentication entry point use the following JSON structure (health checks use the Actuator format):

| Field | Type | Description |
|---|---|---|
| `status` | Integer | Response HTTP status. |
| `error` | String | HTTP reason phrase. |
| `message` | String | Error message. |
| `timestamp` | Instant | Error timestamp. |
| `path` | String | Request URI. |
| `fieldErrors` | Object (String → String) | Field-name-to-message map; included for request-body validation errors only. |

**Quick links:** [Auth](#auth-module) · [Profile](#profile-module) · [Municipalities](#municipalities-module) · [Data Collection](#data-collection-module) · [Rule Administration](#rule-administration-module) · [Eligibility](#eligibility-module) · [Calendar](#calendar-module) · [Notifications](#notifications-module) · [Simulation](#simulation-module) · [Actuator](#actuator)

---

## Auth Module

Account registration, verification, authentication, token management, password recovery and administrative user management.

**Base URL:** `/api/v1/auth`

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Registers a user and sends an email verification code. | `201 Created` |
| POST | `/api/v1/auth/verify-email` | Verifies the account email using the supplied code. | `204 No Content` |
| POST | `/api/v1/auth/login` | Authenticates an active, email-verified user and returns tokens. | `200 OK` |
| POST | `/api/v1/auth/refresh` | Rotates the refresh token and issues a new access token. | `200 OK` |
| POST | `/api/v1/auth/logout` | Invalidates the supplied refresh token. | `204 No Content` |
| POST | `/api/v1/auth/resend-code` | Resends the email verification code. | `204 No Content` |
| POST | `/api/v1/auth/forgot-password` | Requests a password reset verification code. | `204 No Content` |
| POST | `/api/v1/auth/reset-password` | Resets the password using a valid reset code. | `204 No Content` |
| GET | `/api/v1/auth/me` | Returns the authenticated user's account details. | `200 OK` |
| GET | `/api/v1/auth/users` | Lists user accounts with pagination. | `200 OK` |
| PATCH | `/api/v1/auth/users/{targetId}/deactivate` | Deactivates a user account and revokes its refresh token. | `204 No Content` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | No | None | No |
| POST | `/api/v1/auth/verify-email` | No | None | No |
| POST | `/api/v1/auth/login` | No | None | No |
| POST | `/api/v1/auth/refresh` | No | None | No |
| POST | `/api/v1/auth/logout` | No | None | No |
| POST | `/api/v1/auth/resend-code` | No | None | No |
| POST | `/api/v1/auth/forgot-password` | No | None | No |
| POST | `/api/v1/auth/reset-password` | No | None | No |
| GET | `/api/v1/auth/me` | Yes | None | No |
| GET | `/api/v1/auth/users` | Yes | `ADMIN` | Yes |
| PATCH | `/api/v1/auth/users/{targetId}/deactivate` | Yes | `ADMIN` | No |

### Endpoint Parameters & Examples

#### POST `/api/v1/auth/register`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `firstName` | Body | String | Yes | First name; non-blank, maximum 50 characters. |
| `lastName` | Body | String | Yes | Last name; non-blank, maximum 50 characters. |
| `email` | Body | String | Yes | Valid email address. |
| `password` | Body | String | Yes | Non-blank password, 8–20 characters. |

**Request format**

```json
{
  "firstName": "Alex",
  "lastName": "Ivanov",
  "email": "alex@example.com",
  "password": "Example123!"
}
```

**Response format**

Empty

Response header: `Location: /api/v1/auth/login`.

#### POST `/api/v1/auth/verify-email`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Valid email address. |
| `code` | Body | String | Yes | Six-digit verification code. |

**Request format**

```json
{"email": "alex@example.com", "code": "123456"}
```

**Response format**

Empty

#### POST `/api/v1/auth/login`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Valid email address. |
| `password` | Body | String | Yes | Non-blank account password. |

**Request format**

```json
{"email": "alex@example.com", "password": "Example123!"}
```

**Response format**

```json
{"accessToken": "<signed-jwt>", "refreshToken": "9ab26d77-cb3f-49c9-80dc-4646eca75961"}
```

#### POST `/api/v1/auth/refresh`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `refreshToken` | Body | String | Yes | Issued refresh token (UUID string). |

**Request format**

```json
{"refreshToken": "c9259d14-4d26-4eaf-b991-717f0a43e012"}
```

**Response format**

```json
{"accessToken": "<signed-jwt>", "refreshToken": "9ab26d77-cb3f-49c9-80dc-4646eca75961"}
```

#### POST `/api/v1/auth/logout`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `refreshToken` | Body | String | Yes | Issued refresh token (UUID string). |

**Request format**

```json
{"refreshToken": "9ab26d77-cb3f-49c9-80dc-4646eca75961"}
```

**Response format**

Empty

#### POST `/api/v1/auth/resend-code`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Valid email address, maximum 320 characters. |

**Request format**

```json
{"email": "alex@example.com"}
```

**Response format**

Empty

#### POST `/api/v1/auth/forgot-password`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Valid email address. |

**Request format**

```json
{"email": "alex@example.com"}
```

**Response format**

Empty

#### POST `/api/v1/auth/reset-password`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Valid email address. |
| `code` | Body | String | Yes | Six-digit verification code. |
| `newPassword` | Body | String | Yes | Non-blank new password, 8–20 characters. |
| `confirmPassword` | Body | String | Yes | Non-blank; must match the new password. |

**Request format**

```json
{
  "email": "alex@example.com",
  "code": "123456",
  "newPassword": "NewExample456!",
  "confirmPassword": "NewExample456!"
}
```

**Response format**

Empty

#### GET `/api/v1/auth/me`

**Request format**

Empty

**Response format**

```json
{"id": 1, "firstName": "Alex", "lastName": "Ivanov", "email": "alex@example.com", "active": true}
```

#### GET `/api/v1/auth/users`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `page` | Query | Integer | No | Zero-based page index; default `0`. |
| `size` | Query | Integer | No | Page size; default `20` (Spring Data maximum 2000). |
| `sort` | Query | String (repeatable) | No | Sort property and direction, e.g. `id,asc`; default `id,asc`. |

**Request format**

Empty

**Response format**

```json
{
  "content": [
    {"id": 1, "firstName": "Alex", "lastName": "Ivanov", "email": "alex@example.com", "active": true}
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "sort": {"empty": false, "sorted": true, "unsorted": false},
    "offset": 0,
    "paged": true,
    "unpaged": false
  },
  "totalPages": 1,
  "totalElements": 1,
  "last": true,
  "size": 20,
  "number": 0,
  "sort": {"empty": false, "sorted": true, "unsorted": false},
  "numberOfElements": 1,
  "first": true,
  "empty": false
}
```

#### PATCH `/api/v1/auth/users/{targetId}/deactivate`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `targetId` | Path | Long | Yes | Target user ID. |

**Request format**

Empty

**Response format**

Empty

---

## Profile Module

Creates and manages citizen profiles, including protected identity fields and editable circumstances.

**Base URL:** `/api/v1/profile`

Optional profile fields use `null` for unknown information. The backend calculates age and number of children; the latter is `null` when child information is unknown.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| POST | `/api/v1/profile` | Creates the authenticated user's citizen profile. | `201 Created` |
| GET | `/api/v1/profile` | Returns the authenticated user's citizen profile. | `200 OK` |
| PUT | `/api/v1/profile` | Replaces all editable fields in the authenticated user's profile. | `200 OK` |
| PUT | `/api/v1/profile/users/{targetId}/protected-fields` | Corrects protected identity fields of a citizen profile. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| POST | `/api/v1/profile` | Yes | None | No |
| GET | `/api/v1/profile` | Yes | None | No |
| PUT | `/api/v1/profile` | Yes | None | No |
| PUT | `/api/v1/profile/users/{targetId}/protected-fields` | Yes | `ADMIN` | No |

### Endpoint Parameters & Examples

#### POST `/api/v1/profile`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `dateOfBirth` | Body | Date | Yes | Date of birth (strictly in the past). |
| `biologicalSex` | Body | Enum | Yes | `MALE`, `FEMALE`. |
| `citizenship` | Body | Enum | Yes | `BULGARIAN`, `EU`, `NON_EU`. |
| `region` | Body | String | No | Bulgarian region from `GET /api/v1/municipalities/regions`; maximum 100 characters. |

**Request format**

```json
{
  "dateOfBirth": "1995-06-15",
  "biologicalSex": "FEMALE",
  "citizenship": "BULGARIAN",
  "region": "Бургас"
}
```

**Response format**

```json
{
  "id": 1,
  "dateOfBirth": "1995-06-15",
  "age": 31,
  "biologicalSex": "FEMALE",
  "citizenship": "BULGARIAN",
  "region": "Бургас",
  "maritalStatus": null,
  "educationLevel": null,
  "studentStatus": null,
  "employmentStatus": null,
  "registeredAtLabourOffice": null,
  "healthInsured": null,
  "disabilityPercentage": null,
  "monthlyIncome": null,
  "isSingleParent": null,
  "expectingChild": null,
  "identityCardExpiryDate": null,
  "children": null,
  "numberOfChildren": null,
  "updatedAt": "2026-11-29T01:00:00Z"
}
```

Response header: `Location: /api/v1/profile`.

#### GET `/api/v1/profile`

**Request format**

Empty

**Response format**

```json
{
  "id": 1,
  "dateOfBirth": "1995-06-15",
  "age": 31,
  "biologicalSex": "FEMALE",
  "citizenship": "BULGARIAN",
  "region": "Бургас",
  "maritalStatus": "SINGLE",
  "educationLevel": "SECONDARY",
  "studentStatus": "NONE",
  "employmentStatus": "EMPLOYED",
  "registeredAtLabourOffice": false,
  "healthInsured": true,
  "disabilityPercentage": 0,
  "monthlyIncome": 950.0,
  "isSingleParent": true,
  "expectingChild": false,
  "identityCardExpiryDate": "2027-06-15",
  "children": [
    {"dateOfBirth": "2018-06-15", "schoolGrade": 2, "disabilityPercentage": 0, "age": 8}
  ],
  "numberOfChildren": 1,
  "updatedAt": "2026-11-29T01:00:00Z"
}
```

#### PUT `/api/v1/profile`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `region` | Body | String | No | Bulgarian region from `GET /api/v1/municipalities/regions`; maximum 100 characters. |
| `maritalStatus` | Body | Enum | No | `SINGLE`, `MARRIED`, `COHABITING`, `DIVORCED`, `WIDOWED`. |
| `educationLevel` | Body | Enum | No | `NONE`, `PRIMARY`, `BASIC`, `SECONDARY`, `BACHELOR`, `MASTER`, `DOCTORATE`. |
| `studentStatus` | Body | Enum | No | `NONE`, `SCHOOL`, `UNIVERSITY`. |
| `employmentStatus` | Body | Enum | No | `EMPLOYED`, `SELF_EMPLOYED`, `UNEMPLOYED`, `RETIRED`, `NOT_WORKING`. |
| `registeredAtLabourOffice` | Body | Boolean | No | Registered at the labour office. |
| `healthInsured` | Body | Boolean | No | Has health insurance. |
| `disabilityPercentage` | Body | Integer | No | Disability percentage, 0–100. |
| `monthlyIncome` | Body | Decimal | No | Personal monthly income in EUR; non-negative, at most 8 integer and 2 fractional digits. |
| `isSingleParent` | Body | Boolean | No | Single-parent status. |
| `expectingChild` | Body | Boolean | No | Expecting a child. |
| `identityCardExpiryDate` | Body | Date | No | Identity card expiry date. |
| `children` | Body | Array&lt;Object&gt; | No | Child records; maximum 100, no null elements. Empty array means no children; null means unknown. |
| `children[].dateOfBirth` | Body | Date | No | Child's birth date; today or earlier. |
| `children[].schoolGrade` | Body | Integer | No | School grade, 0–12. |
| `children[].disabilityPercentage` | Body | Integer | No | Child's disability percentage, 0–100. |

**Request format**

```json
{
  "region": "Бургас",
  "maritalStatus": "SINGLE",
  "educationLevel": "SECONDARY",
  "studentStatus": "NONE",
  "employmentStatus": "EMPLOYED",
  "registeredAtLabourOffice": false,
  "healthInsured": true,
  "disabilityPercentage": 0,
  "monthlyIncome": 950.0,
  "isSingleParent": true,
  "expectingChild": false,
  "identityCardExpiryDate": "2027-06-15",
  "children": [
    {"dateOfBirth": "2018-06-15", "schoolGrade": 2, "disabilityPercentage": 0}
  ]
}
```

**Response format**

```json
{
  "id": 1,
  "dateOfBirth": "1995-06-15",
  "age": 31,
  "biologicalSex": "FEMALE",
  "citizenship": "BULGARIAN",
  "region": "Бургас",
  "maritalStatus": "SINGLE",
  "educationLevel": "SECONDARY",
  "studentStatus": "NONE",
  "employmentStatus": "EMPLOYED",
  "registeredAtLabourOffice": false,
  "healthInsured": true,
  "disabilityPercentage": 0,
  "monthlyIncome": 950.0,
  "isSingleParent": true,
  "expectingChild": false,
  "identityCardExpiryDate": "2027-06-15",
  "children": [
    {"dateOfBirth": "2018-06-15", "schoolGrade": 2, "disabilityPercentage": 0, "age": 8}
  ],
  "numberOfChildren": 1,
  "updatedAt": "2026-11-29T01:00:00Z"
}
```

Omitted editable fields are cleared. Send all existing values you want to keep; use `children: []` for known zero children.

#### PUT `/api/v1/profile/users/{targetId}/protected-fields`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `targetId` | Path | Long | Yes | Target user's ID (not the profile ID). |
| `dateOfBirth` | Body | Date | Yes | Date of birth (strictly in the past). |
| `biologicalSex` | Body | Enum | Yes | `MALE`, `FEMALE`. |
| `citizenship` | Body | Enum | Yes | `BULGARIAN`, `EU`, `NON_EU`. |

**Request format**

```json
{"dateOfBirth": "1995-06-15", "biologicalSex": "FEMALE", "citizenship": "BULGARIAN"}
```

**Response format**

```json
{
  "id": 1,
  "dateOfBirth": "1995-06-15",
  "age": 31,
  "biologicalSex": "FEMALE",
  "citizenship": "BULGARIAN",
  "region": "Бургас",
  "maritalStatus": "SINGLE",
  "educationLevel": "SECONDARY",
  "studentStatus": "NONE",
  "employmentStatus": "EMPLOYED",
  "registeredAtLabourOffice": false,
  "healthInsured": true,
  "disabilityPercentage": 0,
  "monthlyIncome": 950.0,
  "isSingleParent": true,
  "expectingChild": false,
  "identityCardExpiryDate": "2027-06-15",
  "children": [
    {"dateOfBirth": "2018-06-15", "schoolGrade": 2, "disabilityPercentage": 0, "age": 8}
  ],
  "numberOfChildren": 1,
  "updatedAt": "2026-11-29T01:00:00Z"
}
```

---

## Municipalities Module

Provides Bulgarian municipality and region reference data for profile forms.

**Base URL:** `/api/v1/municipalities`

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/api/v1/municipalities` | Lists or searches municipalities by name. | `200 OK` |
| GET | `/api/v1/municipalities/regions` | Returns distinct Bulgarian regions. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/api/v1/municipalities` | Yes | None | No |
| GET | `/api/v1/municipalities/regions` | Yes | None | No |

### Endpoint Parameters & Examples

#### GET `/api/v1/municipalities`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `query` | Query | String | No | Case-insensitive municipality-name substring; missing or blank returns all. |

**Request format**

Empty

**Response format**

```json
[
  {"id": 2, "code": "BGS04", "name": "Бургас", "oblast": "Бургас"}
]
```

#### GET `/api/v1/municipalities/regions`

**Request format**

Empty

**Response format**

```json
["Бургас", "Варна"]
```

Illustrative array excerpt; the actual endpoint returns all available regions.

---

## Data Collection Module

Starts asynchronous government-data collection and AI processing, reports job progress, and exposes stored source documents.

**Base URL:** `/api/v1/admin/data`

Job states: `IDLE`, `RUNNING`, `SUCCESS`, `COMPLETED_WITH_ERRORS`. Document states: `NEW`, `PROCESSED`, `PARTIAL`, `FAILED`. Source categories: `SOCIAL_ASSISTANCE`, `ADMINISTRATIVE`.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| POST | `/api/v1/admin/data/refresh` | Starts a new asynchronous collection and processing job. | `202 Accepted` |
| GET | `/api/v1/admin/data/status` | Returns the current or most recent collection job status. | `200 OK` |
| GET | `/api/v1/admin/data/documents` | Lists stored government-document summaries newest ID first. | `200 OK` |
| GET | `/api/v1/admin/data/documents/{id}` | Returns extracted source text and document metadata. | `200 OK` |
| GET | `/api/v1/admin/data/documents/{id}/original` | Downloads the original stored document bytes. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| POST | `/api/v1/admin/data/refresh` | Yes | `ADMIN` | No |
| GET | `/api/v1/admin/data/status` | Yes | `ADMIN` | No |
| GET | `/api/v1/admin/data/documents` | Yes | `ADMIN` | Yes |
| GET | `/api/v1/admin/data/documents/{id}` | Yes | `ADMIN` | No |
| GET | `/api/v1/admin/data/documents/{id}/original` | Yes | `ADMIN` | No |

### Endpoint Parameters & Examples

#### POST `/api/v1/admin/data/refresh`

**Request format**

Empty

**Response format**

```json
{
  "state": "RUNNING",
  "startedAt": "2026-11-29T01:00:00Z",
  "finishedAt": null,
  "fetched": 0,
  "changed": 0,
  "processed": 0,
  "generatedRules": 0,
  "errors": []
}
```

The response is the current job status; completion is asynchronous.

#### GET `/api/v1/admin/data/status`

**Request format**

Empty

**Response format**

```json
{
  "state": "SUCCESS",
  "startedAt": "2026-11-29T01:00:00Z",
  "finishedAt": "2026-11-29T01:01:00Z",
  "fetched": 1,
  "changed": 1,
  "processed": 1,
  "generatedRules": 1,
  "errors": []
}
```

#### GET `/api/v1/admin/data/documents`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `page` | Query | Integer | No | Zero-based page index; default `0`, negative values are clamped to `0`. |
| `size` | Query | Integer | No | Page size; default `20`, clamped to the range 1–100. |

**Request format**

Empty

**Response format**

```json
{
  "content": [
    {
      "id": 7,
      "sourceUrl": "https://example.invalid/document",
      "category": "SOCIAL_ASSISTANCE",
      "title": "Illustrative source document",
      "contentHash": "0827ed292a672bd2779ad720c25d5f44ff470fcffc3716083dac0a96d5a07af1",
      "version": 1,
      "status": "PROCESSED",
      "active": true,
      "fetchedAt": "2026-11-29T01:00:00Z",
      "lastCheckedAt": "2026-11-29T01:00:00Z",
      "error": null
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "sort": {"empty": false, "sorted": true, "unsorted": false},
    "offset": 0,
    "paged": true,
    "unpaged": false
  },
  "totalPages": 1,
  "totalElements": 1,
  "last": true,
  "size": 20,
  "number": 0,
  "sort": {"empty": false, "sorted": true, "unsorted": false},
  "numberOfElements": 1,
  "first": true,
  "empty": false
}
```

#### GET `/api/v1/admin/data/documents/{id}`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `id` | Path | Long | Yes | Government document ID. |

**Request format**

Empty

**Response format**

```json
{
  "id": 7,
  "title": "Illustrative source document",
  "url": "https://example.invalid/document",
  "category": "SOCIAL_ASSISTANCE",
  "text": "Illustrative source text: eligible citizens may apply by 31 December 2026.",
  "version": 1
}
```

#### GET `/api/v1/admin/data/documents/{id}/original`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `id` | Path | Long | Yes | Government document ID. |

**Request format**

Empty

**Response format**

Binary bytes (`Content-Type: application/octet-stream`), not JSON.

Response header: `Content-Disposition: attachment; filename=document-{id}.bin`.

---

## Rule Administration Module

Lists structured rules generated from official documents and lets administrators approve or reject eligible rules.

**Base URL:** `/api/v1/admin/rules`

Rule statuses: `PENDING`, `APPROVED`, `REJECTED`. Only active rules from the current document version that are pending or auto-approved can be manually reviewed. `autoValidated` distinguishes automatic from manual approval.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/api/v1/admin/rules` | Lists generated rules newest ID first, optionally filtered by review status. | `200 OK` |
| GET | `/api/v1/admin/rules/{id}` | Returns a rule, its source metadata and review status. | `200 OK` |
| PATCH | `/api/v1/admin/rules/{id}/approve` | Validates and manually approves a reviewable rule. | `200 OK` |
| PATCH | `/api/v1/admin/rules/{id}/reject` | Rejects a reviewable rule and records the reason. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/api/v1/admin/rules` | Yes | `ADMIN` | Yes |
| GET | `/api/v1/admin/rules/{id}` | Yes | `ADMIN` | No |
| PATCH | `/api/v1/admin/rules/{id}/approve` | Yes | `ADMIN` | No |
| PATCH | `/api/v1/admin/rules/{id}/reject` | Yes | `ADMIN` | No |

### Endpoint Parameters & Examples

#### GET `/api/v1/admin/rules`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `status` | Query | Enum | No | `PENDING`, `APPROVED`, `REJECTED`; omitted returns all statuses. |
| `page` | Query | Integer | No | Zero-based page index; default `0`, negative values are clamped to `0`. |
| `size` | Query | Integer | No | Page size; default `20`, clamped to the range 1–100. |

**Request format**

Empty

**Response format**

```json
{
  "content": [
    {
      "id": 12,
      "rule": {
        "type": "RIGHT",
        "title": "Illustrative assistance application",
        "description": "Illustrative eligibility rule for demonstrating the response structure.",
        "legalBasis": "Illustrative source only",
        "institution": "Example institution",
        "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
        "exceptions": null,
        "benefit": "Illustrative assistance",
        "requiredDocuments": [],
        "deadlines": [
          {
            "description": "Illustrative application deadline",
            "type": "ABSOLUTE",
            "date": "2026-12-31",
            "month": null,
            "day": null,
            "field": null,
            "offsetDays": null
          }
        ],
        "validFrom": null,
        "validTo": null,
        "missingFields": [],
        "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
      },
      "documentId": 7,
      "sourceUrl": "https://example.invalid/document",
      "sourceTitle": "Illustrative source document",
      "category": "SOCIAL_ASSISTANCE",
      "sourceVersion": 1,
      "fetchedAt": "2026-11-29T01:00:00Z",
      "lastCheckedAt": "2026-11-29T01:00:00Z",
      "active": true,
      "sourceMayBeStale": false,
      "status": "PENDING",
      "validatedBy": null,
      "validatedAt": null,
      "autoValidated": false,
      "rejectionReason": null
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "sort": {"empty": false, "sorted": true, "unsorted": false},
    "offset": 0,
    "paged": true,
    "unpaged": false
  },
  "totalPages": 1,
  "totalElements": 1,
  "last": true,
  "size": 20,
  "number": 0,
  "sort": {"empty": false, "sorted": true, "unsorted": false},
  "numberOfElements": 1,
  "first": true,
  "empty": false
}
```

#### GET `/api/v1/admin/rules/{id}`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `id` | Path | Long | Yes | Citizen rule ID. |

**Request format**

Empty

**Response format**

```json
{
  "id": 12,
  "rule": {
    "type": "RIGHT",
    "title": "Illustrative assistance application",
    "description": "Illustrative eligibility rule for demonstrating the response structure.",
    "legalBasis": "Illustrative source only",
    "institution": "Example institution",
    "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
    "exceptions": null,
    "benefit": "Illustrative assistance",
    "requiredDocuments": [],
    "deadlines": [
      {
        "description": "Illustrative application deadline",
        "type": "ABSOLUTE",
        "date": "2026-12-31",
        "month": null,
        "day": null,
        "field": null,
        "offsetDays": null
      }
    ],
    "validFrom": null,
    "validTo": null,
    "missingFields": [],
    "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
  },
  "documentId": 7,
  "sourceUrl": "https://example.invalid/document",
  "sourceTitle": "Illustrative source document",
  "category": "SOCIAL_ASSISTANCE",
  "sourceVersion": 1,
  "fetchedAt": "2026-11-29T01:00:00Z",
  "lastCheckedAt": "2026-11-29T01:00:00Z",
  "active": true,
  "sourceMayBeStale": false,
  "status": "PENDING",
  "validatedBy": null,
  "validatedAt": null,
  "autoValidated": false,
  "rejectionReason": null
}
```

#### PATCH `/api/v1/admin/rules/{id}/approve`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `id` | Path | Long | Yes | Citizen rule ID. |

**Request format**

Empty

**Response format**

```json
{
  "id": 12,
  "rule": {
    "type": "RIGHT",
    "title": "Illustrative assistance application",
    "description": "Illustrative eligibility rule for demonstrating the response structure.",
    "legalBasis": "Illustrative source only",
    "institution": "Example institution",
    "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
    "exceptions": null,
    "benefit": "Illustrative assistance",
    "requiredDocuments": [],
    "deadlines": [
      {
        "description": "Illustrative application deadline",
        "type": "ABSOLUTE",
        "date": "2026-12-31",
        "month": null,
        "day": null,
        "field": null,
        "offsetDays": null
      }
    ],
    "validFrom": null,
    "validTo": null,
    "missingFields": [],
    "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
  },
  "documentId": 7,
  "sourceUrl": "https://example.invalid/document",
  "sourceTitle": "Illustrative source document",
  "category": "SOCIAL_ASSISTANCE",
  "sourceVersion": 1,
  "fetchedAt": "2026-11-29T01:00:00Z",
  "lastCheckedAt": "2026-11-29T01:00:00Z",
  "active": true,
  "sourceMayBeStale": false,
  "status": "APPROVED",
  "validatedBy": 2,
  "validatedAt": "2026-11-29T01:02:00Z",
  "autoValidated": false,
  "rejectionReason": null
}
```

#### PATCH `/api/v1/admin/rules/{id}/reject`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `id` | Path | Long | Yes | Citizen rule ID. |
| `reason` | Body | String | Yes | Non-blank rejection reason, maximum 1000 characters. |

**Request format**

```json
{"reason": "Source evidence is insufficient."}
```

**Response format**

```json
{
  "id": 12,
  "rule": {
    "type": "RIGHT",
    "title": "Illustrative assistance application",
    "description": "Illustrative eligibility rule for demonstrating the response structure.",
    "legalBasis": "Illustrative source only",
    "institution": "Example institution",
    "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
    "exceptions": null,
    "benefit": "Illustrative assistance",
    "requiredDocuments": [],
    "deadlines": [
      {
        "description": "Illustrative application deadline",
        "type": "ABSOLUTE",
        "date": "2026-12-31",
        "month": null,
        "day": null,
        "field": null,
        "offsetDays": null
      }
    ],
    "validFrom": null,
    "validTo": null,
    "missingFields": [],
    "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
  },
  "documentId": 7,
  "sourceUrl": "https://example.invalid/document",
  "sourceTitle": "Illustrative source document",
  "category": "SOCIAL_ASSISTANCE",
  "sourceVersion": 1,
  "fetchedAt": "2026-11-29T01:00:00Z",
  "lastCheckedAt": "2026-11-29T01:00:00Z",
  "active": true,
  "sourceMayBeStale": false,
  "status": "REJECTED",
  "validatedBy": 2,
  "validatedAt": "2026-11-29T01:02:00Z",
  "autoValidated": false,
  "rejectionReason": "Source evidence is insufficient."
}
```

---

## Eligibility Module

Evaluates active, approved, effective rules against the authenticated user's saved citizen profile.

**Base URL:** `/api/v1/eligibility`

Requires a saved profile with `citizenship: BULGARIAN`. Match statuses: `MATCHED`, `NOT_MATCHED`, `INSUFFICIENT_DATA`. Auto-approved rules are included only when `AUTO_VALIDATE=true`.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/api/v1/eligibility` | Returns personalized rights and obligations and their match status. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/api/v1/eligibility` | Yes | None | No |

### Endpoint Parameters & Examples

#### GET `/api/v1/eligibility`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `includeNotMatched` | Query | Boolean | No | Include non-matching rules; default `false`. |

**Request format**

Empty

**Response format**

```json
[
  {
    "rule": {
      "id": 12,
      "rule": {
        "type": "RIGHT",
        "title": "Illustrative assistance application",
        "description": "Illustrative eligibility rule for demonstrating the response structure.",
        "legalBasis": "Illustrative source only",
        "institution": "Example institution",
        "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
        "exceptions": null,
        "benefit": "Illustrative assistance",
        "requiredDocuments": [],
        "deadlines": [
          {
            "description": "Illustrative application deadline",
            "type": "ABSOLUTE",
            "date": "2026-12-31",
            "month": null,
            "day": null,
            "field": null,
            "offsetDays": null
          }
        ],
        "validFrom": null,
        "validTo": null,
        "missingFields": [],
        "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
      },
      "documentId": 7,
      "sourceUrl": "https://example.invalid/document",
      "sourceTitle": "Illustrative source document",
      "category": "SOCIAL_ASSISTANCE",
      "sourceVersion": 1,
      "fetchedAt": "2026-11-29T01:00:00Z",
      "lastCheckedAt": "2026-11-29T01:00:00Z",
      "active": true,
      "sourceMayBeStale": false,
      "status": "APPROVED",
      "validatedBy": null,
      "validatedAt": "2026-11-29T01:02:00Z",
      "autoValidated": false,
      "rejectionReason": null
    },
    "status": "MATCHED",
    "missingFields": [],
    "sourceMayBeStale": false,
    "notice": "Информационен резултат от AI-структурирани правила. Проверете официалния източник; компетентната институция определя правото."
  }
]
```

---

## Calendar Module

Lists deadlines from matched rules and tracks whether individual calendar events have been completed.

**Base URL:** `/api/v1/calendar`

Requires a saved Bulgarian-citizen profile. Dates are interpreted using `Europe/Sofia`; ranges are inclusive and must not exceed two years.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/api/v1/calendar` | Lists matched-rule calendar events within the requested date range. | `200 OK` |
| PATCH | `/api/v1/calendar/{key}` | Marks a calendar event as completed or incomplete. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/api/v1/calendar` | Yes | None | No |
| PATCH | `/api/v1/calendar/{key}` | Yes | None | No |

### Endpoint Parameters & Examples

#### GET `/api/v1/calendar`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `from` | Query | Date | No | Start date; default today minus 30 days. |
| `to` | Query | Date | No | End date; default today plus one year. |

**Request format**

Empty

**Response format**

```json
[
  {
    "id": "b5505db2aad54cdcf41ee8c5901e60aedf6b04cb198739bc554252e1c0dd97d5",
    "ruleId": 12,
    "title": "Illustrative assistance application",
    "type": "RIGHT",
    "description": "Illustrative application deadline",
    "dueDate": "2026-12-31",
    "sourceUrl": "https://example.invalid/document",
    "completed": false,
    "sourceMayBeStale": false
  }
]
```

#### PATCH `/api/v1/calendar/{key}`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `key` | Path | String | Yes | Event ID from the calendar response (SHA-256 hex string). |
| `dueDate` | Query | Date | Yes | Exact due date of the event. |
| `completed` | Body | Boolean | Yes | `true` marks complete; `false` removes completion. |

**Request format**

```json
{"completed": true}
```

**Response format**

```json
{
  "id": "b5505db2aad54cdcf41ee8c5901e60aedf6b04cb198739bc554252e1c0dd97d5",
  "ruleId": 12,
  "title": "Illustrative assistance application",
  "type": "RIGHT",
  "description": "Illustrative application deadline",
  "dueDate": "2026-12-31",
  "sourceUrl": "https://example.invalid/document",
  "completed": true,
  "sourceMayBeStale": false
}
```

---

## Notifications Module

Gets and updates the authenticated user's email reminder preferences.

**Base URL:** `/api/v1/notifications/settings`

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/api/v1/notifications/settings` | Returns the user's notification settings or the defaults. | `200 OK` |
| PUT | `/api/v1/notifications/settings` | Updates the user's email reminder preferences. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/api/v1/notifications/settings` | Yes | None | No |
| PUT | `/api/v1/notifications/settings` | Yes | None | No |

### Endpoint Parameters & Examples

#### GET `/api/v1/notifications/settings`

**Request format**

Empty

**Response format**

```json
{"enabled": false, "daysBefore": 7}
```

#### PUT `/api/v1/notifications/settings`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `enabled` | Body | Boolean | Yes | Whether email deadline reminders are enabled. |
| `daysBefore` | Body | Integer | Yes | Days before a deadline to send a reminder, 1–90. |

**Request format**

```json
{"enabled": true, "daysBefore": 3}
```

**Response format**

```json
{"enabled": true, "daysBefore": 3}
```

---

## Simulation Module

Temporarily overrides selected profile characteristics and recalculates rule eligibility without changing the saved profile.

**Base URL:** `/api/v1/simulation`

Requires a saved Bulgarian-citizen profile. Omitted or null overrides retain existing values; non-matching results are excluded. When a different age is supplied the date of birth becomes unknown for rule evaluation.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| POST | `/api/v1/simulation` | Evaluates rights and obligations under hypothetical circumstances. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| POST | `/api/v1/simulation` | Yes | None | No |

### Endpoint Parameters & Examples

#### POST `/api/v1/simulation`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `age` | Body | Integer | No | Hypothetical age, 0–130. |
| `biologicalSex` | Body | Enum | No | `MALE`, `FEMALE`. |
| `region` | Body | String | No | Bulgarian region from `GET /api/v1/municipalities/regions`; maximum 100 characters. |
| `maritalStatus` | Body | Enum | No | `SINGLE`, `MARRIED`, `COHABITING`, `DIVORCED`, `WIDOWED`. |
| `educationLevel` | Body | Enum | No | `NONE`, `PRIMARY`, `BASIC`, `SECONDARY`, `BACHELOR`, `MASTER`, `DOCTORATE`. |
| `studentStatus` | Body | Enum | No | `NONE`, `SCHOOL`, `UNIVERSITY`. |
| `employmentStatus` | Body | Enum | No | `EMPLOYED`, `SELF_EMPLOYED`, `UNEMPLOYED`, `RETIRED`, `NOT_WORKING`. |
| `registeredAtLabourOffice` | Body | Boolean | No | Registered at the labour office. |
| `healthInsured` | Body | Boolean | No | Has health insurance. |
| `disabilityPercentage` | Body | Integer | No | Disability percentage, 0–100. |
| `monthlyIncome` | Body | Decimal | No | Personal monthly income in EUR; non-negative, at most 8 integer and 2 fractional digits. |
| `isSingleParent` | Body | Boolean | No | Single-parent status. |
| `expectingChild` | Body | Boolean | No | Expecting a child. |
| `identityCardExpiryDate` | Body | Date | No | Identity card expiry date. |
| `numberOfChildren` | Body | Integer | No | Hypothetical number of children, 0–100; must equal the list length if children are supplied. |
| `children` | Body | Array&lt;Object&gt; | No | Hypothetical child records; maximum 100, no null elements. Empty array means no children; omitted or null retains existing child data unless the count changes. |
| `children[].dateOfBirth` | Body | Date | No | Child's birth date; today or earlier. |
| `children[].schoolGrade` | Body | Integer | No | School grade, 0–12. |
| `children[].disabilityPercentage` | Body | Integer | No | Child's disability percentage, 0–100. |

**Request format**

```json
{
  "age": 35,
  "employmentStatus": "UNEMPLOYED",
  "numberOfChildren": 2,
  "children": [
    {"dateOfBirth": "2018-06-15", "schoolGrade": 2, "disabilityPercentage": 0},
    {"dateOfBirth": "2024-08-10", "schoolGrade": null, "disabilityPercentage": 0}
  ]
}
```

**Response format**

```json
[
  {
    "rule": {
      "id": 12,
      "rule": {
        "type": "RIGHT",
        "title": "Illustrative assistance application",
        "description": "Illustrative eligibility rule for demonstrating the response structure.",
        "legalBasis": "Illustrative source only",
        "institution": "Example institution",
        "conditions": {"operator": "EQ", "field": "citizenship", "value": "BULGARIAN", "rules": null, "reason": null},
        "exceptions": null,
        "benefit": "Illustrative assistance",
        "requiredDocuments": [],
        "deadlines": [
          {
            "description": "Illustrative application deadline",
            "type": "ABSOLUTE",
            "date": "2026-12-31",
            "month": null,
            "day": null,
            "field": null,
            "offsetDays": null
          }
        ],
        "validFrom": null,
        "validTo": null,
        "missingFields": [],
        "evidence": "Illustrative source text: eligible citizens may apply by 31 December 2026."
      },
      "documentId": 7,
      "sourceUrl": "https://example.invalid/document",
      "sourceTitle": "Illustrative source document",
      "category": "SOCIAL_ASSISTANCE",
      "sourceVersion": 1,
      "fetchedAt": "2026-11-29T01:00:00Z",
      "lastCheckedAt": "2026-11-29T01:00:00Z",
      "active": true,
      "sourceMayBeStale": false,
      "status": "APPROVED",
      "validatedBy": null,
      "validatedAt": "2026-11-29T01:02:00Z",
      "autoValidated": false,
      "rejectionReason": null
    },
    "status": "MATCHED",
    "missingFields": [],
    "sourceMayBeStale": false,
    "notice": "Информационен резултат от AI-структурирани правила. Проверете официалния източник; компетентната институция определя правото."
  }
]
```

If only a changed child count is supplied, the individual children's characteristics become unknown.

---

## Actuator

Spring Boot management discovery and health-check endpoints. Only health is exposed by the application configuration.

**Base URL:** `/actuator`

Health component details are hidden (`management.endpoint.health.show-details=never`). Available group or component paths depend on runtime health contributors and visibility. Actuator is outside `/api/v1`.

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/actuator` | Returns links to the exposed management endpoints. | `200 OK` |
| GET | `/actuator/health` | Returns the aggregate service health status. | `200 OK` |
| GET | `/actuator/health/{*path}` | Returns health status for an available health group or visible component path. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/actuator` | Yes | None | No |
| GET | `/actuator/health` | No | None | No |
| GET | `/actuator/health/{*path}` | No | None | No |

### Endpoint Parameters & Examples

#### GET `/actuator`

**Request format**

Empty

**Response format**

```json
{
  "_links": {
    "self": {"href": "http://127.0.0.1:7070/actuator", "templated": false},
    "health": {"href": "http://127.0.0.1:7070/actuator/health", "templated": false},
    "health-path": {"href": "http://127.0.0.1:7070/actuator/health/{*path}", "templated": true}
  }
}
```

#### GET `/actuator/health`

**Request format**

Empty

**Response format**

```json
{"status": "UP", "groups": ["liveness", "readiness"]}
```

The groups array reflects available runtime health groups and may be omitted.

#### GET `/actuator/health/{*path}`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `path` | Path | String | Yes | Remaining health path segments; e.g. `liveness` or `readiness` when available. |

**Request format**

Empty

**Response format**

```json
{"status": "UP"}
```

This is Actuator's runtime-dependent catch-all route, not a custom application controller.
