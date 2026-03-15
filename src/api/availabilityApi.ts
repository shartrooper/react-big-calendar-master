import apiClient from './axios'

// Define open hours structure
export interface OpenHour {
  openHour: number
  openMinute: number
  closeHour: number
  closeMinute: number
}

export interface OpenHoursBlock {
  daysOfTheWeek: number[]
  hours: OpenHour[]
}

// Define the calendar item from GHL API response
export interface CalendarData {
  id: string
  name: string
  description: string
  eventColor: string
  openHours: OpenHoursBlock[]
  widget_uri: string
}

// Define location configuration structure
export interface LocationConfiguration {
  location: string
  position: number
  kind: string
  zoomOauthId: string
  meetingId: string
  alias?: string
}

// Define appointment status types
export type AppointmentStatus = 'confirmed' | 'cancelled' | 'showed' | 'no_show' | 'invalid' | 'unconfirmed'

// Define calendar event structure
export interface CalendarEvent {
  id: string
  title: string
  appointmentStatus: AppointmentStatus
  calendarId: string
  startTime: string
  endTime: string
  notes: string
  assignedUserId: string
  contactId: string
  locationId: string
  groupId: string
  dateAdded: string
  dateUpdated: string
  address: string
  assignedResources: unknown[]
  isRecurring: boolean
  createdBy: {
    source: string
    userId: string | null
  }
}

// Define the calendars API response
export interface CalendarsResponse {
  calendars: {
    id: string
    name: string
    description: string
    eventColor: string
    openHours: OpenHoursBlock[]
    // Include other fields that we don't extract but are in the response
    locationId: string
    groupId: string
    teamMembers: Array<{
      priority: number
      selected: boolean
      userId: string
      isZoomAdded: string
      zoomOauthId: string
      locationConfigurations: LocationConfiguration[]
      isPrimary: boolean
    }>
    [key: string]: unknown
  }[]
  traceId: string
}

// Define calendar events API response
export interface CalendarEventsResponse {
  events: CalendarEvent[]
  traceId: string
}

// Define the calendars query parameters
export interface CalendarsParams extends Record<string, string> {
  locationId: string
  groupId: string
}

// Define calendar events query parameters
export interface CalendarEventsParams extends Record<string, string> {
  locationId: string
  groupId: string
  startTime: string // convert to string for API query params
  endTime: string // convert to string for API query params
}

// Define free slots query parameters
export interface FreeSlotsParams extends Record<string, string> {
  startDate: string // Unix timestamp in milliseconds as string
  endDate: string // Unix timestamp in milliseconds as string
}

// Define free slots response structure
export interface FreeSlotsResponse {
  [date: string]: {
    slots: string[] // Array of ISO datetime strings
  }
}

export type FreeSlotsResponseUnion = FreeSlotsResponse | (FreeSlotsResponse & { traceId: string })

// API Error type
export interface ApiError {
  message: string
  status?: number
  details?: unknown
}

/**
 * Get Calendars from GHL
 * Retrieves all calendar configurations for the specified location and group.
 *
 * @param params - Query parameters including:
 *   - locationId: string (required) - Location ID
 *   - groupId: string (required) - Group ID
 */
export const getCalendars = async (params: CalendarsParams): Promise<CalendarData[]> => {
  try {
    const response = await apiClient.get('/calendars/', {
      params,
      headers: {
        Version: '2021-04-15', // GHL 2.0 API version header
      },
    })

    const calendarsResponse = response.data as CalendarsResponse

    // Extract and transform the required fields from each calendar
    const transformedCalendars: CalendarData[] = calendarsResponse.calendars.map(calendar => ({
      id: calendar.id,
      name: calendar.name,
      description: calendar.description,
      eventColor: calendar.eventColor,
      openHours: calendar.openHours,
      widget_uri: `https://api.leadconnectorhq.com/widget/booking/${calendar.id}`,
    }))

    return transformedCalendars
  } catch (error: unknown) {
    console.error('Error fetching calendars:', error)
    const apiError: ApiError = {
      message: 'Error fetching calendars',
      details: error,
    }

    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: unknown } }
      if (axiosError.response) {
        apiError.status = axiosError.response.status
        apiError.details = axiosError.response.data
      }
    }

    throw apiError
  }
}

/**
 * Get Calendar Events from GHL
 * Retrieves all events for the specified location and group within a time range.
 *
 * @param params - Query parameters including:
 *   - locationId: string (required) - Location ID
 *   - groupId: string (required) - Group ID
 *   - startTime: number (required) - Start time as unix timestamp in milliseconds
 *   - endTime: number (required) - End time as unix timestamp in milliseconds
 */
export const getCalendarEvents = async (params: CalendarEventsParams): Promise<CalendarEvent[]> => {
  try {
    const response = await apiClient.get('/calendars/events', {
      params,
      headers: {
        Version: '2021-04-15', // GHL 2.0 API version header
      },
    })

    const eventsResponse = response.data as CalendarEventsResponse

    return eventsResponse.events
  } catch (error: unknown) {
    console.error('Error fetching calendar events:', error)
    const apiError: ApiError = {
      message: 'Error fetching calendar events',
      details: error,
    }

    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: unknown } }
      if (axiosError.response) {
        apiError.status = axiosError.response.status
        apiError.details = axiosError.response.data
      }
    }

    throw apiError
  }
}

/**
 * Get Free Slots for a specific calendar from GHL
 * Retrieves available time slots for booking within a date range.
 *
 * @param calendarId - The unique ID of the calendar
 * @param params - Query parameters including:
 *   - startDate: string (required) - Start date as unix timestamp in milliseconds (string format)
 *   - endDate: string (required) - End date as unix timestamp in milliseconds (string format)
 *   Note: The range between startDate and endDate cannot exceed 31 days
 */
export const getCalendarFreeSlots = async (calendarId: string, params: FreeSlotsParams): Promise<FreeSlotsResponse> => {
  try {
    const response = await apiClient.get(`/calendars/${calendarId}/free-slots`, {
      params,
      headers: {
        Version: '2021-04-15', // GHL 2.0 API version header
      },
    })

    return response.data as FreeSlotsResponse
  } catch (error: unknown) {
    console.error(`Error fetching free slots for calendar ${calendarId}:`, error)
    const apiError: ApiError = {
      message: `Error fetching free slots for calendar ${calendarId}`,
      details: error,
    }

    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: unknown } }
      if (axiosError.response) {
        apiError.status = axiosError.response.status
        apiError.details = axiosError.response.data
      }
    }

    throw apiError
  }
}
