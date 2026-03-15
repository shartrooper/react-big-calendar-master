import { CalendarData, OpenHoursBlock, FreeSlotsResponse } from '../api/availabilityApi'

/**
 * Check if a calendar is available on a specific date based on its openHours configuration
 * @param calendar - The calendar data with openHours configuration
 * @param targetDate - The date to check availability for
 * @returns boolean - true if calendar is available on the given date
 */
export const isCalendarAvailableOnDate = (calendar: CalendarData, targetDate: Date): boolean => {
  // If no openHours configuration, assume always available
  if (!calendar.openHours || calendar.openHours.length === 0) {
    return true
  }

  // Get the day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const dayOfWeek = targetDate.getDay()

  // Check if any openHours block includes this day of the week
  return calendar.openHours.some((block: OpenHoursBlock) => {
    // Check if this block applies to the target day
    const appliesToDay = block.daysOfTheWeek.includes(dayOfWeek)

    // Check if there are any hours defined for this block
    const hasAvailableHours = block.hours && block.hours.length > 0

    return appliesToDay && hasAvailableHours
  })
}

/**
 * Check if a calendar is available at a specific date and time
 * @param calendar - The calendar data with openHours configuration
 * @param targetDate - The date to check availability for
 * @param targetTime - The time in HH:MM format (24-hour)
 * @returns boolean - true if calendar is available at the given date and time
 */
export const isCalendarAvailableAtDateTime = (
  calendar: CalendarData,
  targetDate: Date,
  targetTime: string
): boolean => {
  // If no openHours configuration, assume always available
  if (!calendar.openHours || calendar.openHours.length === 0) {
    return true
  }

  const dayOfWeek = targetDate.getDay()
  const [targetHour, targetMinute] = targetTime.split(':').map(Number)
  const targetTimeInMinutes = targetHour * 60 + targetMinute

  return calendar.openHours.some((block: OpenHoursBlock) => {
    if (!block.daysOfTheWeek.includes(dayOfWeek) || !block.hours) {
      return false
    }

    return block.hours.some(hourRange => {
      const openTimeInMinutes = hourRange.openHour * 60 + hourRange.openMinute
      const closeTimeInMinutes = hourRange.closeHour * 60 + hourRange.closeMinute

      return targetTimeInMinutes >= openTimeInMinutes && targetTimeInMinutes <= closeTimeInMinutes
    })
  })
}

/**
 * Get flexible time options for filtering across all calendars
 * @param calendars - Array of calendar data
 * @param targetDate - The date to get time options for
 * @returns Array of common scheduling time options
 */
export const getAvailableTimeOptions = (
  calendars: CalendarData[],
  targetDate: Date
): Array<{ value: string; label: string }> => {
  // Generate comprehensive time options every 30 minutes from 6 AM to 10 PM
  const timeOptions: Array<{ value: string; label: string }> = []

  // Start from 6:00 AM (06:00) to 10:00 PM (22:00)
  for (let hour = 6; hour <= 22; hour++) {
    // Add :00 and :30 for each hour
    for (let minute of [0, 30]) {
      // Skip 22:30 (10:30 PM) to end at 10:00 PM
      if (hour === 22 && minute === 30) continue

      const value = formatTimeFor24Hour(hour, minute)
      const label = formatTime(hour, minute)

      timeOptions.push({
        value,
        label,
      })
    }
  }

  console.log('Generated', timeOptions.length, 'flexible scheduling time options (6 AM - 10 PM, 30-min intervals)')
  return timeOptions
}

/**
 * Get available time slots for a calendar on a specific date (for display purposes)
 * @param calendar - The calendar data with openHours configuration
 * @param targetDate - The date to get time slots for
 * @returns Array of time slot objects
 */
export const getAvailableTimeSlotsForDate = (
  calendar: CalendarData,
  targetDate: Date
): Array<{ time: string; display: string }> => {
  if (!calendar.openHours || !Array.isArray(calendar.openHours) || calendar.openHours.length === 0) {
    return []
  }

  const dayOfWeek = targetDate.getDay()
  const timeSlots: Array<{ time: string; display: string }> = []

  calendar.openHours.forEach((block: OpenHoursBlock) => {
    // Safety checks
    if (!block || !Array.isArray(block.daysOfTheWeek) || !Array.isArray(block.hours)) {
      console.log(`Invalid block structure for calendar ${calendar.name}:`, block)
      return
    }

    if (block.daysOfTheWeek.includes(dayOfWeek) && block.hours && block.hours.length > 0) {
      block.hours.forEach(hourRange => {
        // Safety checks for hour range
        if (
          !hourRange ||
          typeof hourRange.openHour !== 'number' ||
          typeof hourRange.openMinute !== 'number' ||
          typeof hourRange.closeHour !== 'number' ||
          typeof hourRange.closeMinute !== 'number'
        ) {
          console.log(`Invalid hour range for calendar ${calendar.name}:`, hourRange)
          return
        }

        try {
          const openTime = formatTime(hourRange.openHour, hourRange.openMinute)
          const closeTime = formatTime(hourRange.closeHour, hourRange.closeMinute)
          const openTimeFormatted = formatTimeFor24Hour(hourRange.openHour, hourRange.openMinute)

          const slot = {
            time: openTimeFormatted,
            display: `${openTime} - ${closeTime}`,
          }

          timeSlots.push(slot)
        } catch (error) {
          console.error(`Error formatting time for calendar ${calendar.name}:`, error, hourRange)
        }
      })
    }
  })

  return timeSlots
}

/**
 * Format hour and minute into readable time string
 * @param hour - Hour (0-23)
 * @param minute - Minute (0-59)
 * @returns Formatted time string (e.g., "9:00 AM", "2:30 PM")
 */
const formatTime = (hour: number, minute: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  const displayMinute = minute.toString().padStart(2, '0')

  return `${displayHour}:${displayMinute} ${period}`
}

/**
 * Format hour and minute into 24-hour format for comparisons
 * @param hour - Hour (0-23)
 * @param minute - Minute (0-59)
 * @returns Formatted time string in HH:MM format
 */
const formatTimeFor24Hour = (hour: number, minute: number): string => {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

/**
 * Get human readable day names for the days a calendar is available
 * @param calendar - The calendar data with openHours configuration
 * @returns Array of day names
 */
export const getAvailableDaysForCalendar = (calendar: CalendarData): string[] => {
  if (!calendar.openHours || !Array.isArray(calendar.openHours) || calendar.openHours.length === 0) {
    return []
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const availableDays = new Set<number>()

  calendar.openHours.forEach((block: OpenHoursBlock) => {
    block.daysOfTheWeek.forEach(day => {
      if (block.hours && block.hours.length > 0) {
        availableDays.add(day)
      }
    })
  })

  return Array.from(availableDays)
    .sort((a, b) => a - b)
    .map(dayNumber => dayNames[dayNumber])
}

// ===== NEW SLOT-BASED AVAILABILITY FUNCTIONS =====

/**
 * Check if a calendar has available slots on a specific date using real slot data
 * @param slotsData - The free slots response from API
 * @param targetDate - The date to check availability for
 * @returns boolean - true if calendar has available slots on the given date
 */
export const isCalendarAvailableOnDateWithSlots = (
  slotsData: FreeSlotsResponse | undefined,
  targetDate: Date
): boolean => {
  if (!slotsData) return false

  // Format target date as YYYY-MM-DD to match API response keys
  const targetDateKey = formatDateForSlotKey(targetDate)

  // Check if the date exists in the slots data and has available slots
  const daySlots = slotsData[targetDateKey]
  return daySlots && daySlots.slots && daySlots.slots.length > 0
}

/**
 * Check if a calendar has available slots at a specific date and time using real slot data
 * @param slotsData - The free slots response from API
 * @param targetDate - The date to check availability for
 * @param targetTime - The time in HH:MM format (24-hour)
 * @returns boolean - true if calendar has available slots at the given date and time
 */
export const isCalendarAvailableAtDateTimeWithSlots = (
  slotsData: FreeSlotsResponse | undefined,
  targetDate: Date,
  targetTime: string
): boolean => {
  if (!slotsData) return false

  // Format target date as YYYY-MM-DD to match API response keys
  const targetDateKey = formatDateForSlotKey(targetDate)

  // Get slots for the target date
  const daySlots = slotsData[targetDateKey]
  if (!daySlots || !daySlots.slots || daySlots.slots.length === 0) {
    return false
  }

  // Parse target time
  const [targetHour, targetMinute] = targetTime.split(':').map(Number)

  // Check if any slot matches or is close to the target time
  return daySlots.slots.some(slotDateTime => {
    try {
      const slotDate = new Date(slotDateTime)
      const slotHour = slotDate.getHours()
      const slotMinute = slotDate.getMinutes()

      // Check if slot time matches target time (within same hour and minute)
      return slotHour === targetHour && slotMinute === targetMinute
    } catch (error) {
      console.error('Error parsing slot datetime:', slotDateTime, error)
      return false
    }
  })
}

/**
 * Get available time options from real slot data for a specific date
 * @param slotsData - The free slots response from API
 * @param targetDate - The date to get time options for
 * @returns Array of time options with value and label
 */
export const getAvailableTimeOptionsFromSlots = (
  slotsData: FreeSlotsResponse | undefined,
  targetDate: Date
): Array<{ value: string; label: string }> => {
  if (!slotsData) return []

  // Format target date as YYYY-MM-DD to match API response keys
  const targetDateKey = formatDateForSlotKey(targetDate)

  // Get slots for the target date
  const daySlots = slotsData[targetDateKey]
  if (!daySlots || !daySlots.slots || daySlots.slots.length === 0) {
    return []
  }

  // Convert slot datetimes to time options
  const timeOptions: Array<{ value: string; label: string }> = []

  daySlots.slots.forEach(slotDateTime => {
    try {
      const slotDate = new Date(slotDateTime)
      const hour = slotDate.getHours()
      const minute = slotDate.getMinutes()

      const value = formatTimeFor24Hour(hour, minute)
      const label = formatTime(hour, minute)

      // Avoid duplicates
      if (!timeOptions.some(option => option.value === value)) {
        timeOptions.push({ value, label })
      }
    } catch (error) {
      console.error('Error parsing slot datetime:', slotDateTime, error)
    }
  })

  // Sort by time
  timeOptions.sort((a, b) => a.value.localeCompare(b.value))

  return timeOptions
}

/**
 * Get available time slots for display from real slot data
 * @param slotsData - The free slots response from API
 * @param targetDate - The date to get time slots for
 * @returns Array of time slot objects with formatted display
 */
export const getAvailableTimeSlotsFromSlots = (
  slotsData: FreeSlotsResponse | undefined,
  targetDate: Date
): Array<{ time: string; display: string; datetime: string }> => {
  if (!slotsData) return []

  // Format target date as YYYY-MM-DD to match API response keys
  const targetDateKey = formatDateForSlotKey(targetDate)

  // Get slots for the target date
  const daySlots = slotsData[targetDateKey]
  if (!daySlots || !daySlots.slots || daySlots.slots.length === 0) {
    return []
  }

  // Convert slot datetimes to display format
  const timeSlots: Array<{ time: string; display: string; datetime: string }> = []

  daySlots.slots.forEach(slotDateTime => {
    try {
      const slotDate = new Date(slotDateTime)
      const hour = slotDate.getHours()
      const minute = slotDate.getMinutes()

      const time = formatTimeFor24Hour(hour, minute)
      const display = formatTime(hour, minute)

      timeSlots.push({
        time,
        display,
        datetime: slotDateTime,
      })
    } catch (error) {
      console.error('Error parsing slot datetime:', slotDateTime, error)
    }
  })

  // Sort by time
  timeSlots.sort((a, b) => a.time.localeCompare(b.time))

  return timeSlots
}

/**
 * Check if multiple calendars have availability using slot data
 * @param calendarsWithSlots - Map of calendar IDs to their slot data
 * @param targetDate - The date to check availability for
 * @param targetTime - Optional time in HH:MM format (24-hour)
 * @returns Array of calendar IDs that have availability
 */
export const getAvailableCalendarsFromSlots = (
  calendarsWithSlots: Record<string, FreeSlotsResponse | undefined>,
  targetDate: Date,
  targetTime?: string
): string[] => {
  const availableCalendarIds: string[] = []

  Object.entries(calendarsWithSlots).forEach(([calendarId, slotsData]) => {
    if (targetTime) {
      // Check for specific time availability
      if (isCalendarAvailableAtDateTimeWithSlots(slotsData, targetDate, targetTime)) {
        availableCalendarIds.push(calendarId)
      }
    } else {
      // Check for general date availability
      if (isCalendarAvailableOnDateWithSlots(slotsData, targetDate)) {
        availableCalendarIds.push(calendarId)
      }
    }
  })

  return availableCalendarIds
}

/**
 * Format a date as YYYY-MM-DD to match API slot data keys
 * @param date - The date to format
 * @returns Formatted date string
 */
export const formatDateForSlotKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Get combined time options from multiple calendars' slot data
 * @param calendarsWithSlots - Map of calendar IDs to their slot data
 * @param targetDate - The date to get time options for
 * @returns Array of unique time options sorted by time
 */
export const getCombinedTimeOptionsFromSlots = (
  calendarsWithSlots: Record<string, FreeSlotsResponse | undefined>,
  targetDate: Date
): Array<{ value: string; label: string }> => {
  const allTimeOptions = new Map<string, string>() // value -> label

  Object.values(calendarsWithSlots).forEach(slotsData => {
    const timeOptions = getAvailableTimeOptionsFromSlots(slotsData, targetDate)
    timeOptions.forEach(option => {
      allTimeOptions.set(option.value, option.label)
    })
  })

  // Convert to array and sort
  const sortedOptions = Array.from(allTimeOptions.entries())
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.value.localeCompare(b.value))

  return sortedOptions
}
