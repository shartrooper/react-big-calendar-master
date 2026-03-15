import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import {
  getCalendars,
  getCalendarEvents,
  getCalendarFreeSlots,
  CalendarData,
  CalendarEvent,
  CalendarEventsParams,
  CalendarsParams,
  FreeSlotsParams,
  FreeSlotsResponse,
} from '../api/availabilityApi'
import { LOCATION_ID, GROUP_ID } from '../constants/teamMembers'

// API Error type for calendars queries
export type ApiError = {
  message: string
  status?: number
  details?: unknown
}

// Re-export the types from availabilityApi
export type { CalendarData, CalendarEvent, CalendarEventsParams, CalendarsParams, FreeSlotsParams, FreeSlotsResponse }

/**
 * Hook to fetch calendars data once on app hard render
 * Uses 24-hour caching for configuration data
 */
export function useCalendars() {
  const params: CalendarsParams = {
    locationId: LOCATION_ID,
    groupId: GROUP_ID,
  }

  return useQuery<CalendarData[], ApiError>(['calendars', params], () => getCalendars(params), {
    // 24-hour caching for configuration data
    staleTime: 24 * 60 * 60 * 1000, // 24 hours - data stays fresh for a full day
    cacheTime: 24 * 60 * 60 * 1000, // 24 hours - keep in cache for a full day
    refetchOnWindowFocus: false, // Don't refetch when user switches back to tab
    refetchOnReconnect: false, // Don't refetch on network reconnection
    retry: false, // Don't retry failed requests automatically
  })
}

/**
 * Custom hook to fetch calendar events with polling
 */
export const useCalendarEvents = (startDate: Date, endDate: Date) => {
  // Convert dates to unix timestamps in milliseconds
  const startTime = startDate.getTime().toString()
  const endTime = endDate.getTime().toString()

  const params: CalendarEventsParams = {
    locationId: LOCATION_ID,
    groupId: GROUP_ID,
    startTime,
    endTime,
  }

  return useQuery<CalendarEvent[], Error>(['calendar-events', startTime, endTime], () => getCalendarEvents(params), {
    refetchInterval: 2 * 60 * 1000, // Poll every 2 minutes
    staleTime: 30000, // 30 seconds
    cacheTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: false,
    refetchIntervalInBackground: true,
  })
}

/**
 * Custom hook to fetch calendar events for the current week
 * Used for displaying weekly appointment counts on the dashboard
 */
export const useWeeklyEvents = () => {
  // Get start and end of current week (Sunday to Saturday)
  const getWeekBounds = () => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay()) // Go to Sunday
    startOfWeek.setHours(0, 0, 0, 0)

    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6) // Go to Saturday
    endOfWeek.setHours(23, 59, 59, 999)

    return { startOfWeek, endOfWeek }
  }

  const { startOfWeek, endOfWeek } = getWeekBounds()

  // Convert dates to unix timestamps in milliseconds
  const startTime = startOfWeek.getTime().toString()
  const endTime = endOfWeek.getTime().toString()

  const params: CalendarEventsParams = {
    locationId: LOCATION_ID,
    groupId: GROUP_ID,
    startTime,
    endTime,
  }

  return useQuery<CalendarEvent[], Error>(['weekly-events', startTime, endTime], () => getCalendarEvents(params), {
    refetchInterval: 5 * 60 * 1000, // Poll every 5 minutes for dashboard
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    refetchIntervalInBackground: false, // Don't poll in background for dashboard
  })
}

// Date range types for appointment filtering
export type AppointmentDateRange = 'thisWeek' | 'next2Weeks'

/**
 * Custom hook to fetch calendar events for different date ranges
 * Used for displaying appointment counts with flexible date filtering
 */
export const useAppointmentEvents = (dateRange: AppointmentDateRange = 'thisWeek') => {
  // Calculate date bounds based on the selected range
  const getDateBounds = (range: AppointmentDateRange) => {
    const now = new Date()
    const startOfCurrentWeek = new Date(now)
    startOfCurrentWeek.setDate(now.getDate() - now.getDay()) // Go to Sunday
    startOfCurrentWeek.setHours(0, 0, 0, 0)

    let startDate: Date
    let endDate: Date

    switch (range) {
      case 'thisWeek':
        startDate = new Date(startOfCurrentWeek)
        endDate = new Date(startOfCurrentWeek)
        endDate.setDate(startOfCurrentWeek.getDate() + 6) // Go to Saturday
        endDate.setHours(23, 59, 59, 999)
        break

      case 'next2Weeks':
        // Start from next Sunday (after current week)
        startDate = new Date(startOfCurrentWeek)
        startDate.setDate(startOfCurrentWeek.getDate() + 7) // Next Sunday

        // End 2 weeks later (2 weeks = 14 days)
        endDate = new Date(startDate)
        endDate.setDate(startDate.getDate() + 13) // 2 weeks from start (13 days to include both weeks)
        endDate.setHours(23, 59, 59, 999)
        break

      default:
        // Default to this week
        startDate = new Date(startOfCurrentWeek)
        endDate = new Date(startOfCurrentWeek)
        endDate.setDate(startOfCurrentWeek.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
    }

    return { startDate, endDate }
  }

  const { startDate, endDate } = getDateBounds(dateRange)

  // Convert dates to unix timestamps in milliseconds
  const startTime = startDate.getTime().toString()
  const endTime = endDate.getTime().toString()

  const params: CalendarEventsParams = {
    locationId: LOCATION_ID,
    groupId: GROUP_ID,
    startTime,
    endTime,
  }

  return useQuery<CalendarEvent[], Error>(
    ['appointment-events', dateRange, startTime, endTime],
    () => getCalendarEvents(params),
    {
      refetchInterval: 5 * 60 * 1000, // Poll every 5 minutes for dashboard
      staleTime: 2 * 60 * 1000, // 2 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchIntervalInBackground: false, // Don't poll in background for dashboard
    }
  )
}

/**
 * Helper function to get date range display text and date bounds
 */
export const getDateRangeInfo = (dateRange: AppointmentDateRange) => {
  const now = new Date()
  const startOfCurrentWeek = new Date(now)
  startOfCurrentWeek.setDate(now.getDate() - now.getDay())
  startOfCurrentWeek.setHours(0, 0, 0, 0)

  switch (dateRange) {
    case 'thisWeek':
      const endOfCurrentWeek = new Date(startOfCurrentWeek)
      endOfCurrentWeek.setDate(startOfCurrentWeek.getDate() + 6)
      return {
        label: 'This Week',
        description: `${startOfCurrentWeek.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })} - ${endOfCurrentWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        startDate: startOfCurrentWeek,
        endDate: endOfCurrentWeek,
      }

    case 'next2Weeks':
      const startOfNext2Weeks = new Date(startOfCurrentWeek)
      startOfNext2Weeks.setDate(startOfCurrentWeek.getDate() + 7)
      const endOfNext2Weeks = new Date(startOfNext2Weeks)
      endOfNext2Weeks.setDate(startOfNext2Weeks.getDate() + 13)
      return {
        label: 'Next 2 Weeks',
        description: `${startOfNext2Weeks.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })} - ${endOfNext2Weeks.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        startDate: startOfNext2Weeks,
        endDate: endOfNext2Weeks,
      }

    default:
      return {
        label: 'This Week',
        description: '',
        startDate: startOfCurrentWeek,
        endDate: startOfCurrentWeek,
      }
  }
}

/**
 * Custom hook to fetch free slots for a specific calendar
 * @param calendarId - The calendar ID to fetch slots for
 * @param selectedDate - The date to start searching from (will be start of day)
 * @param enabled - Whether to enable the query (defaults to true when calendarId and selectedDate are provided)
 */
export const useCalendarFreeSlots = (calendarId: string | null, selectedDate: Date | null, enabled: boolean = true) => {
  // Calculate date range: selected date to 6 months ahead (but max 31 days due to API limit)
  const dateRange = useMemo(() => {
    if (!selectedDate) return null

    const startOfDay = new Date(selectedDate)
    startOfDay.setHours(0, 0, 0, 0)

    // End date: 31 days from start (API maximum)
    const endDate = new Date(startOfDay)
    endDate.setDate(startOfDay.getDate() + 31)
    endDate.setHours(23, 59, 59, 999)

    return {
      startDate: startOfDay,
      endDate: endDate,
    }
  }, [selectedDate])

  const params: FreeSlotsParams | null = useMemo(() => {
    if (!dateRange) return null

    return {
      startDate: dateRange.startDate.getTime().toString(),
      endDate: dateRange.endDate.getTime().toString(),
    }
  }, [dateRange])

  return useQuery<FreeSlotsResponse, ApiError>(
    ['calendar-free-slots', calendarId, params],
    () => {
      if (!calendarId || !params) {
        throw new Error('Calendar ID and date range are required')
      }
      return getCalendarFreeSlots(calendarId, params)
    },
    {
      enabled: enabled && !!calendarId && !!params && !!selectedDate,
      staleTime: 5 * 60 * 1000, // 5 minutes - slots can change frequently
      cacheTime: 10 * 60 * 1000, // 10 minutes - keep in cache for reasonable time
      refetchOnWindowFocus: false, // Don't refetch when tab regains focus
      refetchOnReconnect: true, // Refetch on network reconnection
      retry: 2, // Retry failed requests twice
    }
  )
}

/**
 * Hook to fetch free slots for multiple calendars at once
 * Useful for filtering calendars based on availability
 */
export const useMultipleCalendarFreeSlots = (
  calendars: CalendarData[],
  selectedDate: Date | null,
  enabled: boolean = true
) => {
  // Calculate date range: selected date to 31 days ahead (API limit)
  const dateRange = useMemo(() => {
    if (!selectedDate) return null

    const startOfDay = new Date(selectedDate)
    startOfDay.setHours(0, 0, 0, 0)

    // End date: 31 days from start (API maximum)
    const endDate = new Date(startOfDay)
    endDate.setDate(startOfDay.getDate() + 31)
    endDate.setHours(23, 59, 59, 999)

    return {
      startDate: startOfDay,
      endDate: endDate,
    }
  }, [selectedDate])

  const params: FreeSlotsParams | null = useMemo(() => {
    if (!dateRange) return null

    return {
      startDate: dateRange.startDate.getTime().toString(),
      endDate: dateRange.endDate.getTime().toString(),
    }
  }, [dateRange])

  // Create a stable calendar IDs array for the query key
  const calendarIds = useMemo(() => calendars.map(cal => cal.id).sort(), [calendars])

  // Use a single query to fetch all calendar slots
  const {
    data: allSlotsData,
    isLoading,
    isError,
    error,
  } = useQuery<Record<string, FreeSlotsResponse>, ApiError>(
    ['multiple-calendar-free-slots', calendarIds, params],
    async () => {
      if (!params || calendars.length === 0) {
        throw new Error('Date range and calendars are required')
      }

      // Fetch all calendars in parallel
      const promises = calendars.map(calendar => {
        return getCalendarFreeSlots(calendar.id, params)
          .then(data => {
            return { calendarId: calendar.id, data }
          })
          .catch(error => {
            console.error(`Error fetching slots for calendar ${calendar.id}:`, error)
            return { calendarId: calendar.id, data: null }
          })
      })

      const results = await Promise.all(promises)

      // Combine results into a single object
      const combinedData: Record<string, FreeSlotsResponse> = {}
      results.forEach(result => {
        if (result.data) {
          combinedData[result.calendarId] = result.data
        }
      })

      return combinedData
    },
    {
      enabled: enabled && !!params && !!selectedDate && calendars.length > 0,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2,
    }
  )

  return {
    data: allSlotsData || {},
    isLoading,
    isError,
    errors: error ? [error] : [],
  }
}
