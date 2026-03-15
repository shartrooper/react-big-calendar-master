# API Documentation

## Overview

This module provides API functions for fetching calendar data from GoHighLevel (GHL).

## Functions

### `getCalendars(params: CalendarsParams): Promise<CalendarData[]>`

Fetches all calendar configurations for the specified location and group.

**Parameters:**

- `params.locationId` (string, required): The location ID
- `params.groupId` (string, required): The group ID

**Returns:**
An array of calendar objects with the following structure:

```typescript
interface CalendarData {
  id: string
  name: string
  description: string
  eventColor: string
  openHours: OpenHoursBlock[]
  widget_uri: string
}
```

**Example:**

```typescript
import { getCalendars } from '../api/availabilityApi'

const calendars = await getCalendars({
  locationId: 'nhmOlT2iResFf34cBf13',
  groupId: 'MA9wxzwrvKYICjisQVqd',
})
```

## React Hook

### `useCalendars()`

A React hook that fetches calendar data once on app initialization.

**Returns:**
A React Query result object with:

- `data`: Array of calendar configurations
- `isLoading`: Boolean indicating if the request is in progress
- `isError`: Boolean indicating if an error occurred
- `error`: Error object if request failed

**Example:**

```typescript
import { useCalendars } from '../hooks/useAvailabilityData'

const { data: calendars, isLoading, isError } = useCalendars()
```

## API Configuration

- **Base URL**: https://services.leadconnectorhq.com
- **API Version**: 2021-04-15 (GHL 2.0)
- **Authentication**: Bearer token via Authorization header
- **Location ID**: nhmOlT2iResFf34cBf13 (hardcoded)
- **Group ID**: MA9wxzwrvKYICjisQVqd (hardcoded)

## Error Handling

All API functions include comprehensive error handling and return structured error objects with:

- `message`: Human-readable error description
- `status`: HTTP status code (if available)
- `details`: Raw error details for debugging
