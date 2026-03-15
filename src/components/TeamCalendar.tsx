import { FC, useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { useCalendars, useMultipleCalendarFreeSlots } from '../hooks/useAvailabilityData'
import { CalendarData } from '../api/availabilityApi'
import CalendarFilters from './CalendarFilters'
import DateFilter from './DateFilter'
import CalendarAvailabilityInfo from './CalendarAvailabilityInfo'
import WeeklyAppointmentCount from './WeeklyAppointmentCount'
import AppointmentsTable from './AppointmentsTable'
import { FILTER_CATEGORIES, doesCalendarMatchFilters } from '../constants/filterConstants'
import {
  isCalendarAvailableOnDate,
  isCalendarAvailableAtDateTime,
  getAvailableTimeOptions,
  getCombinedTimeOptionsFromSlots,
  getAvailableCalendarsFromSlots,
} from '../utils/availabilityUtils'

// Component for individual embedded calendar
interface EmbeddedCalendarProps {
  calendar: CalendarData
  isVisible: boolean
  refreshTrigger: number
}

const EmbeddedCalendar: FC<EmbeddedCalendarProps> = ({ calendar, isVisible, refreshTrigger }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Add cache-busting parameter to ensure fresh content
  const iframeSrc = useMemo(() => {
    return `${calendar.widget_uri}?_t=${refreshTrigger}`
  }, [calendar.widget_uri, refreshTrigger])

  if (!isVisible) return null

  return (
    <div className='embedded-calendar-card'>
      <div className='calendar-iframe-container'>
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          style={{
            width: '100%',
            border: 'none',
            overflow: 'auto',
            minHeight: '600px',
          }}
          id={`calendar_${calendar.id}_${refreshTrigger}`}
          title={`Calendar for ${calendar.name}`}
          loading='lazy'
        />
      </div>
    </div>
  )
}

const TeamCalendar: FC = () => {
  // State for controlling which calendars are visible
  const [visibleCalendars, setVisibleCalendars] = useState<Record<string, boolean>>({})

  // State for dropdown toggle
  const [showCalendarDropdown, setShowCalendarDropdown] = useState(false)

  // Ref for dropdown click-outside detection
  const dropdownRef = useRef<HTMLDivElement>(null)

  // State for filters
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({
    [FILTER_CATEGORIES.AREA]: [],
    [FILTER_CATEGORIES.LANGUAGE]: [],
    [FILTER_CATEGORIES.JOB]: [],
    [FILTER_CATEGORIES.ATTENDANCE]: [],
  })

  // State for date and time filtering
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)

  // State to trigger iframe refresh
  const [refreshTrigger, setRefreshTrigger] = useState(Date.now())

  // Fetch calendars data
  const { data: calendars, isLoading, isError, error } = useCalendars()

  // Fetch free slots for all calendars when a date is selected
  const { data: calendarsSlotData, isLoading: slotsLoading } = useMultipleCalendarFreeSlots(
    calendars || [],
    selectedDate,
    !!selectedDate && !!calendars && calendars.length > 0
  )

  // Get available time options for the selected date
  const timeOptions = useMemo(() => {
    if (!calendars || !selectedDate) return []

    // Use slot data if available, otherwise fall back to openHours
    if (calendarsSlotData && Object.keys(calendarsSlotData).length > 0) {
      return getCombinedTimeOptionsFromSlots(calendarsSlotData, selectedDate)
    } else {
      return getAvailableTimeOptions(calendars, selectedDate)
    }
  }, [calendars, selectedDate, calendarsSlotData])

  const refreshCalendars = useCallback(() => {
    setRefreshTrigger(Date.now())
  }, [])

  // Auto-refresh every 30 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      refreshCalendars()
    }, 30 * 60 * 1000) // 30 minutes

    return () => clearInterval(interval)
  }, [refreshCalendars])

  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://link.msgsndr.com/js/form_embed.js'
    script.type = 'text/javascript'
    script.async = true

    const existingScript = document.querySelector('script[src="https://link.msgsndr.com/js/form_embed.js"]')
    if (!existingScript) {
      document.head.appendChild(script)
    }

    return () => {
      if (!existingScript && script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  const filteredCalendars = useMemo(() => {
    if (!calendars) return []

    const hasActiveFilters = Object.values(selectedFilters).some(filters => filters.length > 0)
    let calendarsAfterCategoryFilter = calendars

    if (hasActiveFilters) {
      calendarsAfterCategoryFilter = calendars.filter(calendar =>
        doesCalendarMatchFilters(calendar.id, selectedFilters)
      )
    }

    if (selectedDate) {
      // If we're loading slot data, don't filter yet - show all calendars temporarily
      if (slotsLoading) {
        return calendarsAfterCategoryFilter
      }

      // Use slot data if available and loaded
      if (calendarsSlotData && Object.keys(calendarsSlotData).length > 0 && !slotsLoading) {
        const availableCalendarIds = getAvailableCalendarsFromSlots(
          calendarsSlotData,
          selectedDate,
          selectedTime || undefined
        )
        calendarsAfterCategoryFilter = calendarsAfterCategoryFilter.filter(calendar =>
          availableCalendarIds.includes(calendar.id)
        )
      } else {
        calendarsAfterCategoryFilter = calendarsAfterCategoryFilter.filter(calendar =>
          isCalendarAvailableOnDate(calendar, selectedDate)
        )

        if (selectedTime) {
          calendarsAfterCategoryFilter = calendarsAfterCategoryFilter.filter(calendar =>
            isCalendarAvailableAtDateTime(calendar, selectedDate, selectedTime)
          )
        }
      }
    }

    return calendarsAfterCategoryFilter
  }, [calendars, selectedFilters, selectedDate, selectedTime, calendarsSlotData, slotsLoading])

  const availableOnDateTimeCount = useMemo(() => {
    if (!calendars || !selectedDate) return 0

    // If still loading slot data, return total calendars temporarily
    if (slotsLoading) return calendars.length

    // Use slot data if available, otherwise fall back to openHours
    if (calendarsSlotData && Object.keys(calendarsSlotData).length > 0 && !slotsLoading) {
      const availableCalendarIds = getAvailableCalendarsFromSlots(
        calendarsSlotData,
        selectedDate,
        selectedTime || undefined
      )
      return availableCalendarIds.length
    } else {
      let availableCalendars = calendars.filter(calendar => isCalendarAvailableOnDate(calendar, selectedDate))

      if (selectedTime) {
        availableCalendars = availableCalendars.filter(calendar =>
          isCalendarAvailableAtDateTime(calendar, selectedDate, selectedTime)
        )
      }

      return availableCalendars.length
    }
  }, [calendars, selectedDate, selectedTime, calendarsSlotData, slotsLoading])

  // Initialize and update visibility state when filtered calendars change
  // Only update state if the computed visibility map actually changes
  useEffect(() => {
    if (!filteredCalendars) return
    setVisibleCalendars(prevState => {
      const nextState: Record<string, boolean> = {}
      let changed = false

      // Preserve existing visibility or default to true for new calendars
      filteredCalendars.forEach(calendar => {
        const prevValue = prevState[calendar.id]
        const value = prevValue !== undefined ? prevValue : true
        nextState[calendar.id] = value
        if (prevValue === undefined) changed = true
      })

      // Detect removed calendars or changed values
      const prevKeys = Object.keys(prevState)
      const nextKeys = Object.keys(nextState)
      if (prevKeys.length !== nextKeys.length) {
        changed = true
      } else {
        for (const key of prevKeys) {
          if (prevState[key] !== nextState[key]) {
            changed = true
            break
          }
        }
      }

      return changed ? nextState : prevState
    })
  }, [filteredCalendars])

  // Toggle calendar visibility
  const toggleCalendarVisibility = useCallback((calendarId: string) => {
    setVisibleCalendars(prev => ({
      ...prev,
      [calendarId]: !prev[calendarId],
    }))
  }, [])

  // Handle filter changes
  const handleFiltersChange = useCallback((filters: Record<string, string[]>) => {
    setSelectedFilters(filters)
  }, [])

  // Handle date filter changes
  const handleDateChange = useCallback((date: Date | null) => {
    setSelectedDate(date)
    // Clear time when date changes or is cleared
    if (!date) {
      setSelectedTime(null)
    }
  }, [])

  // Handle time filter changes
  const handleTimeChange = useCallback((time: string | null) => {
    setSelectedTime(time)
  }, [])

  // Get visible calendars count
  const visibleCalendarsCount = useMemo(() => {
    return filteredCalendars?.filter(calendar => visibleCalendars[calendar.id]).length || 0
  }, [filteredCalendars, visibleCalendars])

  // Handle click outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCalendarDropdown(false)
      }
    }

    if (showCalendarDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showCalendarDropdown])

  // Loading state
  if (isLoading) {
    return (
      <div className='team-calendar-loading'>
        <h2>Team Calendar</h2>
        <p>Loading calendar configurations...</p>
      </div>
    )
  }

  // Error state
  if (isError) {
    const errorMessage = error?.message || 'Failed to load calendars'
    return (
      <div className='team-calendar-error'>
        <h2>Team Calendar</h2>
        <p>Error: {errorMessage}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    )
  }

  return (
    <div className='team-calendar'>
      <div className='calendar-header-section'>
        <h2>Team Calendar - Booking Widgets</h2>
        <button className='refresh-btn' onClick={refreshCalendars} title='Refresh all calendars'>
          🔄 Refresh
        </button>
      </div>

      {/* Weekly Appointment Count Dashboard */}
      {calendars && <WeeklyAppointmentCount calendars={calendars} />}

      {/* Appointments Table */}
      {calendars && <AppointmentsTable calendars={calendars} selectedDate={selectedDate} />}

      {/* Calendar controls with filters */}
      <div className='calendar-controls'>
        {/* Date & Time Filter */}
        <DateFilter
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          onDateChange={handleDateChange}
          onTimeChange={handleTimeChange}
          availableCount={availableOnDateTimeCount}
          totalCount={calendars?.length || 0}
          timeOptions={timeOptions}
        />

        {/* Category Filter controls */}
        <CalendarFilters
          selectedFilters={selectedFilters}
          onFiltersChange={handleFiltersChange}
          calendarsCount={calendars?.length || 0}
          filteredCount={filteredCalendars?.length || 0}
        />

        <div className='calendar-visibility-controls'>
          <button className='calendar-dropdown-toggle' onClick={() => setShowCalendarDropdown(!showCalendarDropdown)}>
            <span>Calendar Services ({filteredCalendars?.length || 0})</span>
            <span className={`dropdown-arrow ${showCalendarDropdown ? 'open' : ''}`}>▼</span>
          </button>

          {showCalendarDropdown && (
            <div className='calendar-services-dropdown' ref={dropdownRef}>
              <div className='calendar-services-grid'>
                {filteredCalendars?.map(calendar => (
                  <div key={calendar.id} className='calendar-item-container'>
                    <label className='calendar-toggle'>
                      <input
                        type='checkbox'
                        checked={visibleCalendars[calendar.id] || false}
                        onChange={() => toggleCalendarVisibility(calendar.id)}
                      />
                      <span className='calendar-color-indicator' style={{ backgroundColor: calendar.eventColor }} />
                      <span className='calendar-name'>{calendar.name}</span>
                    </label>
                    <CalendarAvailabilityInfo calendar={calendar} selectedDate={selectedDate} />
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <div className='calendar-quick-actions'>
                <button
                  className='quick-action-btn'
                  onClick={() => {
                    const allChecked = filteredCalendars?.every(cal => visibleCalendars[cal.id])
                    const newState: Record<string, boolean> = {}
                    filteredCalendars?.forEach(cal => {
                      newState[cal.id] = !allChecked
                    })
                    setVisibleCalendars(newState)
                  }}
                >
                  {filteredCalendars?.every(cal => visibleCalendars[cal.id]) ? 'Hide All' : 'Show All'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid of embedded calendars */}
      <div className='calendars-grid'>
        {filteredCalendars?.map(calendar => (
          <EmbeddedCalendar
            key={calendar.id}
            calendar={calendar}
            isVisible={visibleCalendars[calendar.id] || false}
            refreshTrigger={refreshTrigger}
          />
        ))}
      </div>

      {/* Summary information */}
      <div className='calendar-summary'>
        <p>
          Showing {visibleCalendarsCount} of {filteredCalendars?.length || 0} calendar widget
          {(filteredCalendars?.length || 0) !== 1 ? 's' : ''}
          {selectedDate && (
            <span>
              {' '}
              available on{' '}
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
          )}
          {selectedTime && (
            <span> at {timeOptions.find(opt => opt.value === selectedTime)?.label || selectedTime}</span>
          )}
        </p>
        <p>
          <small>
            💡 Click on any calendar widget to book an appointment • Calendars auto-refresh every 30 minutes
          </small>
        </p>
        {(Object.values(selectedFilters).some(filters => filters.length > 0) || selectedDate || selectedTime) && (
          <p>
            <small>
              📊 Filtered results: {filteredCalendars?.length || 0} of {calendars?.length || 0} calendars match your
              criteria
              {(selectedDate || selectedTime) &&
                ` (${availableOnDateTimeCount} available${selectedTime ? ' at selected time' : ' on selected date'})`}
            </small>
          </p>
        )}
      </div>
    </div>
  )
}

export default TeamCalendar
