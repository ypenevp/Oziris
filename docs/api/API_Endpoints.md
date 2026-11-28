# Oziris — API Endpoints

REST API reference for the Oziris backend (Spring Boot).

**Jump to:** [General Conventions](#general-conventions) · [Auth Module](#auth-module) · [Actuator](#actuator)

---

## General Conventions

### Host & Port

```
http://127.0.0.1:7070
```

The port is set by `SPRING_PORT` in `server/.env`.

### API Base Path

```
/api/v1
```

All application endpoints use this prefix. Request and response bodies are JSON (`Content-Type: application/json`).

### Roles

| Role | Permissions |
|---|---|
| `USER` | Default role assigned on registration. Can access endpoints that require authentication but no specific role. |
| `ADMIN` | Everything `USER` can, plus admin-only endpoints (listing users, deactivating accounts). |
| `REVIEWER` | Defined in the system. No endpoint is currently restricted to this role. |

### Authentication

- **Method:** JWT Bearer token in the `Authorization` header.

  ```
  Authorization: Bearer <accessToken>
  ```

- **Access token:** signed JWT returned by `login` and `refresh`. Contains the user ID and role. Expires after **1 hour**.
- **Refresh token:** opaque string returned by `login` and `refresh`. Each user has one active refresh token. Every refresh replaces it. Lifetime is set by `REFRESH_EXPIRES_DAYS`.
- **Session:** stateless. No cookies or server-side sessions. CSRF protection is disabled.

### Error Responses

**General error:**

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "User not found",
  "timestamp": "2026-11-28T10:15:30.123Z",
  "path": "/api/v1/auth/me"
}
```

**Validation error** (invalid request body fields):

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "email": "must be a well-formed email address",
    "password": "size must be between 8 and 20"
  },
  "timestamp": "2026-11-28T10:15:30.123Z",
  "path": "/api/v1/auth/register"
}
```

---

## Auth Module

User registration, email verification, login, token management, password reset and user administration.

**Base URL:** `/api/v1/auth`

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Registers a new user account and sends an email verification code. | `201 Created` |
| POST | `/api/v1/auth/verify-email` | Verifies the email with the received code and activates the account. | `204 No Content` |
| POST | `/api/v1/auth/login` | Authenticates the user and returns an access token and a refresh token. | `200 OK` |
| POST | `/api/v1/auth/refresh` | Exchanges a valid refresh token for a new access token and refresh token. | `200 OK` |
| POST | `/api/v1/auth/logout` | Invalidates the given refresh token. | `204 No Content` |
| POST | `/api/v1/auth/resend-code` | Sends a new email verification code, subject to a resend cooldown. | `204 No Content` |
| POST | `/api/v1/auth/forgot-password` | Sends a password reset code to the user's email. | `204 No Content` |
| POST | `/api/v1/auth/reset-password` | Sets a new password using a valid password reset code. | `204 No Content` |
| GET | `/api/v1/auth/me` | Returns the account details of the authenticated user. | `200 OK` |
| GET | `/api/v1/auth/users` | Returns a paginated list of all user accounts. | `200 OK` |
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

### Endpoint Parameters

#### POST `/api/v1/auth/register`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `firstName` | Body | String | Yes | First name, max 50 characters. |
| `lastName` | Body | String | Yes | Last name, max 50 characters. |
| `email` | Body | String | Yes | Valid email address. Must not already be registered. |
| `password` | Body | String | Yes | Password, 8–20 characters. |

**Request format**

```json
{
  "firstName": "Ivan",
  "lastName": "Petrov",
  "email": "ivan.petrov@example.com",
  "password": "StrongPass123"
}
```

**Response format**

Empty. The response includes the header `Location: /api/v1/auth/login`.

#### POST `/api/v1/auth/verify-email`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Email of the account to verify. |
| `code` | Body | String | Yes | 6-digit verification code from the email. |

**Request format**

```json
{
  "email": "ivan.petrov@example.com",
  "code": "482915"
}
```

**Response format**

Empty

#### POST `/api/v1/auth/login`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Account email. |
| `password` | Body | String | Yes | Account password. |

**Request format**

```json
{
  "email": "ivan.petrov@example.com",
  "password": "StrongPass123"
}
```

**Response format**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwicm9sZSI6IlVTRVIifQ.signature",
  "refreshToken": "3f1c2b9e-8a4d-4f7e-9c21-6d5b0e7a1f42"
}
```

#### POST `/api/v1/auth/refresh`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `refreshToken` | Body | String | Yes | Current valid refresh token. |

**Request format**

```json
{
  "refreshToken": "3f1c2b9e-8a4d-4f7e-9c21-6d5b0e7a1f42"
}
```

**Response format**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwicm9sZSI6IlVTRVIifQ.signature",
  "refreshToken": "9a7d4c1e-2b6f-4e3a-8d05-1c9e7f2b4a60"
}
```

#### POST `/api/v1/auth/logout`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `refreshToken` | Body | String | Yes | Refresh token to invalidate. |

**Request format**

```json
{
  "refreshToken": "9a7d4c1e-2b6f-4e3a-8d05-1c9e7f2b4a60"
}
```

**Response format**

Empty

#### POST `/api/v1/auth/resend-code`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Email of an unverified account, max 320 characters. |

**Request format**

```json
{
  "email": "ivan.petrov@example.com"
}
```

**Response format**

Empty

#### POST `/api/v1/auth/forgot-password`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Email of the account whose password should be reset. |

**Request format**

```json
{
  "email": "ivan.petrov@example.com"
}
```

**Response format**

Empty

#### POST `/api/v1/auth/reset-password`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `email` | Body | String | Yes | Account email. |
| `code` | Body | String | Yes | 6-digit password reset code from the email. |
| `newPassword` | Body | String | Yes | New password, 8–20 characters. |
| `confirmPassword` | Body | String | Yes | Must match `newPassword`. |

**Request format**

```json
{
  "email": "ivan.petrov@example.com",
  "code": "731604",
  "newPassword": "NewStrongPass456",
  "confirmPassword": "NewStrongPass456"
}
```

**Response format**

Empty

#### GET `/api/v1/auth/me`

**Request format**

Empty

**Response format**

```json
{
  "id": 1,
  "firstName": "Ivan",
  "lastName": "Petrov",
  "email": "ivan.petrov@example.com",
  "active": true
}
```

#### GET `/api/v1/auth/users`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `page` | Query | Integer | No | Page index, 0-based. Default `0`. |
| `size` | Query | Integer | No | Page size. Default `20`, max `2000`. |
| `sort` | Query | String | No | Sort as `field,direction` (e.g. `id,desc`). Default `id,asc`. |

**Request format**

Empty

**Response format**

```json
{
  "content": [
    {
      "id": 1,
      "firstName": "Ivan",
      "lastName": "Petrov",
      "email": "ivan.petrov@example.com",
      "active": true
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "sort": { "empty": false, "sorted": true, "unsorted": false },
    "offset": 0,
    "paged": true,
    "unpaged": false
  },
  "last": true,
  "totalElements": 1,
  "totalPages": 1,
  "size": 20,
  "number": 0,
  "sort": { "empty": false, "sorted": true, "unsorted": false },
  "first": true,
  "numberOfElements": 1,
  "empty": false
}
```

#### PATCH `/api/v1/auth/users/{targetId}/deactivate`

| Parameter | Location | Type | Required | Description |
|---|---|---|---|---|
| `targetId` | Path | Long | Yes | ID of the user account to deactivate. |

**Request format**

Empty

**Response format**

Empty

---

## Actuator

Application health check provided by Spring Boot Actuator.

**Base URL:** `/actuator` (outside the `/api/v1` base path)

### Endpoints Overview

| Method | Full Endpoint URL | Description | Success Status |
|---|---|---|---|
| GET | `/actuator/health` | Returns the application health status without details. | `200 OK` |

### Endpoint Details

| Method | Full Endpoint URL | JWT Required? | Required Role | Paginated? |
|---|---|---|---|---|
| GET | `/actuator/health` | No | None | No |

### Endpoint Parameters

#### GET `/actuator/health`

**Request format**

Empty

**Response format**

```json
{
  "status": "UP"
}
```
