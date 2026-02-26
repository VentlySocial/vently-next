# Agent API – Event Upload

This document describes the unauthenticated (session-free) API for uploading new events, intended for use by AI agents and integrations.

## Base URL

- **Development:** `http://localhost:3000/api/agent` (or your dev origin)
- **Production:** `https://www.vently.com/api/agent` (or your deployed origin)

## Authentication

The API does **not** use user sessions. Optionally, it can be protected with an API key:

- If `AGENT_API_KEY` is set in the environment, every request **must** include one of:
  - **Header:** `X-API-Key: <your-api-key>`
  - **Header:** `Authorization: Bearer <your-api-key>`
- If `AGENT_API_KEY` is not set, no auth header is required (useful for local/dev).

**Recommendation:** Set `AGENT_API_KEY` in production so only your agent or backend can create events.

---

## Endpoints

### Create event

**`POST /api/agent/events`**

Creates a new event. The event is attributed to the given `organization_id` and `created_by_id` (both must be valid IDs in your system).

#### Request headers

| Header            | Required | Description                          |
|-------------------|----------|--------------------------------------|
| `Content-Type`    | Yes      | `application/json`                   |
| `X-API-Key`       | If configured | Same value as `AGENT_API_KEY` |
| `Authorization`   | If configured | `Bearer <AGENT_API_KEY>`        |

#### Request body

| Field              | Type   | Required | Description |
|--------------------|--------|----------|-------------|
| `name`             | string | Yes      | Event name (1–100 chars). |
| `description`      | string | Yes      | Event description (1–5000 chars). |
| `start_date`       | string | Yes      | Start date/time (ISO 8601 or any parseable date string). Must be in the future. |
| `timezone`         | string | No       | IANA timezone (default: `America/Los_Angeles`). |
| `location`          | object | Yes      | Venue/location (see below). |
| `organization_id`  | string | Yes      | ID of the organization that owns the event. |
| `created_by_id`    | string | Yes      | User ID to attribute as creator (e.g. system user). |
| `ticket_page_url`  | string | No       | If set, event uses third-party ticketing with this URL. |
| `status`           | string | No       | `draft` or `active` (default: `draft`). |
| `geo_area_name`    | string | No       | Geographic area label (default: `San Francisco`). |
| `emoji`            | string | No       | Emoji for the event. If omitted, one is chosen from the event name (same as host create). |
| `primary_color`    | string | No       | Hex color (e.g. `#000000`, default: `#000000`). |

**`location` object:**

| Field         | Type   | Required | Description |
|---------------|--------|----------|-------------|
| `coordinates` | object | Yes      | `{ "latitude": number, "longitude": number }`. Latitude -90–90, longitude -180–180. |
| `name`        | string | No       | Venue name (max 50 chars). Defaults to `"Venue"` if omitted. |
| `address`     | string | No       | Street address (max 100 chars). |
| `city`        | string | No       | City (max 50 chars). |
| `state`       | string | No       | State/region (max 50 chars). |
| `zip_code`    | string | No       | Postal code (max 10 chars). |

#### Example request

```json
{
  "name": "Summer Jazz Night",
  "description": "An evening of live jazz at the waterfront.",
  "start_date": "2025-07-15T19:00:00.000Z",
  "timezone": "America/Los_Angeles",
  "location": {
    "name": "Waterfront Pavilion",
    "address": "100 Harbor Way",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94105",
    "coordinates": { "latitude": 37.7749, "longitude": -122.4194 }
  },
  "organization_id": "507f1f77bcf86cd799439011",
  "created_by_id": "507f191e810c19729de860ea",
  "ticket_page_url": "https://tickets.example.com/summer-jazz",
  "status": "draft",
  "emoji": "🎷",
  "primary_color": "#1a1a2e"
}
```

#### Success response

**Status:** `200 OK`

```json
{
  "success": true,
  "event": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Summer Jazz Night",
    "status": "draft",
    "start_date": "2025-07-15T19:00:00.000Z",
    "organization_id": "507f1f77bcf86cd799439011"
  }
}
```

#### Error responses

| Status | Body | Meaning |
|--------|------|--------|
| `400` | `{ "error": "Validation failed", "details": { "<field>": ["<message>"] } }` | Invalid or missing fields, or `start_date` in the past. |
| `401` | `{ "error": "Unauthorized", "message": "Missing or invalid X-API-Key or Authorization header" }` | API key required but missing or wrong. |
| `500` | `{ "error": "Internal Server Error", "message": "Failed to create event" }` | Server or database error. |

---

## Behavior notes

- **Ticketing:** If `ticket_page_url` is provided, the event is created with third-party ticketing and that URL. Otherwise, it is first-party ticketing with a single “General Admission” free tier.
- **Ids:** `organization_id` and `created_by_id` must exist in your database; the API does not create organizations or users.
- **Chat:** Creating an event also creates an associated chat channel.
- **Sanitization:** Name, description, and location text fields are sanitized before storage.
