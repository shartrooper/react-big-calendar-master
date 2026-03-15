import { FC, useMemo, useState, useEffect, useRef } from 'react'
import { useCalendarEvents } from '../hooks/useAvailabilityData'
import { CalendarData } from '../api/availabilityApi'

interface AppointmentsTableProps {
  calendars: CalendarData[]
  selectedDate?: Date | null
}

// Date range options for appointments table
type TableDateRange = 'selectedDate' | 'thisWeek' | 'next2Weeks'

const AppointmentsTable: FC<AppointmentsTableProps> = ({ calendars, selectedDate }) => {
  const [selectedDateRange, setSelectedDateRange] = useState<TableDateRange>('thisWeek')
  const [selectedSalesReps, setSelectedSalesReps] = useState<string[]>([])
  const [showSalesRepDropdown, setShowSalesRepDropdown] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(true)
  const salesRepDropdownRef = useRef<HTMLDivElement>(null)
  const salesRepButtonRef = useRef<HTMLButtonElement>(null)
  const hasInitializedSalesReps = useRef(false)

  // Initialize with all sales reps selected when calendars are loaded (only once)
  useEffect(() => {
    if (calendars && calendars.length > 0 && !hasInitializedSalesReps.current) {
      setSelectedSalesReps(calendars.map(calendar => calendar.id))
      hasInitializedSalesReps.current = true
    }
  }, [calendars])

  // Automatically switch to selectedDate when a date is selected from outside
  useEffect(() => {
    if (selectedDate && selectedDateRange !== 'selectedDate') {
      setSelectedDateRange('selectedDate')
    }
  }, [selectedDate, selectedDateRange])

  // Get date range based on selected option
  const dateRange = useMemo(() => {
    const now = new Date()
    const startOfCurrentWeek = new Date(now)
    startOfCurrentWeek.setDate(now.getDate() - now.getDay()) // Go to Sunday
    startOfCurrentWeek.setHours(0, 0, 0, 0)

    switch (selectedDateRange) {
      case 'selectedDate':
        if (selectedDate) {
          const startOfDay = new Date(selectedDate)
          startOfDay.setHours(0, 0, 0, 0)
          const endOfDay = new Date(selectedDate)
          endOfDay.setHours(23, 59, 59, 999)
          return { startDate: startOfDay, endDate: endOfDay }
        }
        // Fallback to this week if no date selected
        const endOfCurrentWeek = new Date(startOfCurrentWeek)
        endOfCurrentWeek.setDate(startOfCurrentWeek.getDate() + 6)
        endOfCurrentWeek.setHours(23, 59, 59, 999)
        return { startDate: startOfCurrentWeek, endDate: endOfCurrentWeek }

      case 'thisWeek':
        const endOfThisWeek = new Date(startOfCurrentWeek)
        endOfThisWeek.setDate(startOfCurrentWeek.getDate() + 6)
        endOfThisWeek.setHours(23, 59, 59, 999)
        return { startDate: startOfCurrentWeek, endDate: endOfThisWeek }

      case 'next2Weeks':
        // Start from next Sunday (after current week)
        const startOfNext2Weeks = new Date(startOfCurrentWeek)
        startOfNext2Weeks.setDate(startOfCurrentWeek.getDate() + 7) // Next Sunday

        // End 2 weeks later
        const endOfNext2Weeks = new Date(startOfNext2Weeks)
        endOfNext2Weeks.setDate(startOfNext2Weeks.getDate() + 13) // 2 weeks from start
        endOfNext2Weeks.setHours(23, 59, 59, 999)
        return { startDate: startOfNext2Weeks, endDate: endOfNext2Weeks }

      default:
        const defaultEnd = new Date(startOfCurrentWeek)
        defaultEnd.setDate(startOfCurrentWeek.getDate() + 6)
        defaultEnd.setHours(23, 59, 59, 999)
        return { startDate: startOfCurrentWeek, endDate: defaultEnd }
    }
  }, [selectedDate, selectedDateRange])

  const { data: events, isLoading, isError } = useCalendarEvents(dateRange.startDate, dateRange.endDate)

  // Process events with calendar information
  const processedEvents = useMemo(() => {
    if (!events || !calendars) return []

    const calendarMap = new Map(calendars.map(cal => [cal.id, cal]))

    return events
      .map(event => ({
        ...event,
        calendar: calendarMap.get(event.calendarId),
        startDateTime: new Date(event.startTime),
        endDateTime: new Date(event.endTime),
      }))
      .filter(event => event.calendar) // Only show events for calendars we have data for
      .sort((a, b) => a.startDateTime.getTime() - b.startDateTime.getTime())
  }, [events, calendars])

  // Filter processed events by selected sales reps
  const filteredEvents = useMemo(() => {
    if (!selectedSalesReps.length) {
      return [] // Show nothing if no reps selected
    }

    if (selectedSalesReps.length === calendars.length) {
      return processedEvents // Show all if all reps selected
    }

    return processedEvents.filter(event => event.calendar && selectedSalesReps.includes(event.calendar.id))
  }, [processedEvents, selectedSalesReps, calendars.length])

  // Get unique sales reps from calendars for the multi-select
  const availableSalesReps = useMemo(() => {
    return calendars
      .map(calendar => ({
        id: calendar.id,
        name: calendar.name,
        color: calendar.eventColor,
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [calendars])

  // Handle sales rep selection
  const handleSalesRepToggle = (repId: string) => {
    setSelectedSalesReps(prev => {
      if (prev.includes(repId)) {
        return prev.filter(id => id !== repId)
      } else {
        return [...prev, repId]
      }
    })
  }

  // Handle select/deselect all sales reps
  const handleSelectAllSalesReps = () => {
    if (selectedSalesReps.length === availableSalesReps.length) {
      setSelectedSalesReps([]) // Deselect all
    } else {
      setSelectedSalesReps(availableSalesReps.map(rep => rep.id)) // Select all
    }
  }

  // Handle dropdown toggle
  const handleSalesRepDropdownToggle = () => {
    setShowSalesRepDropdown(!showSalesRepDropdown)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        salesRepDropdownRef.current &&
        !salesRepDropdownRef.current.contains(event.target as Node) &&
        salesRepButtonRef.current &&
        !salesRepButtonRef.current.contains(event.target as Node)
      ) {
        setShowSalesRepDropdown(false)
      }
    }

    if (showSalesRepDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSalesRepDropdown])

  // Format appointment status
  const formatStatus = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      confirmed: { label: 'Confirmed', className: 'status-confirmed' },
      pending: { label: 'Pending', className: 'status-pending' },
      cancelled: { label: 'Cancelled', className: 'status-cancelled' },
      completed: { label: 'Completed', className: 'status-completed' },
      'no-show': { label: 'No Show', className: 'status-no-show' },
    }
    return statusMap[status.toLowerCase()] || { label: status, className: 'status-default' }
  }

  // Format date and time
  const formatDateTime = (date: Date) => {
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    }
  }

  if (isLoading) {
    return (
      <div className='appointments-table-loading'>
        <h3>📋 Scheduled Appointments</h3>
        <p>Loading appointments...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className='appointments-table-error'>
        <h3>📋 Scheduled Appointments</h3>
        <p>Error loading appointments</p>
      </div>
    )
  }

  return (
    <div className={`appointments-table-container ${isCollapsed ? 'collapsed' : ''}`}>
      <div className='appointments-table-header'>
        <div className='appointments-header-title'>
          <h3>📋 Scheduled Appointments</h3>
          <button
            className='collapse-toggle-btn'
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand appointments table' : 'Collapse appointments table'}
          >
            <span className={`collapse-arrow ${isCollapsed ? 'collapsed' : ''}`}>▼</span>
          </button>
        </div>
        {!isCollapsed && (
          <div className='table-controls'>
            {/* Date Range Toggle */}
            <div className='date-range-buttons'>
              <button
                className={`table-toggle-btn ${selectedDateRange === 'selectedDate' ? 'active' : ''}`}
                onClick={() => setSelectedDateRange('selectedDate')}
                disabled={!selectedDate}
              >
                {selectedDate ? 'Selected Date' : 'Today'}
              </button>
              <button
                className={`table-toggle-btn ${selectedDateRange === 'thisWeek' ? 'active' : ''}`}
                onClick={() => setSelectedDateRange('thisWeek')}
              >
                This Week
              </button>
              <button
                className={`table-toggle-btn ${selectedDateRange === 'next2Weeks' ? 'active' : ''}`}
                onClick={() => setSelectedDateRange('next2Weeks')}
              >
                Next 2 Weeks
              </button>
            </div>

            {/* Sales Rep Filter */}
            <div className='sales-rep-filter'>
              <button
                ref={salesRepButtonRef}
                className='sales-rep-dropdown-toggle'
                onClick={handleSalesRepDropdownToggle}
              >
                <span>
                  Sales Reps (
                  {selectedSalesReps.length === 0 || selectedSalesReps.length === calendars.length
                    ? 'All'
                    : selectedSalesReps.length}
                  )
                </span>
                <span className={`dropdown-arrow ${showSalesRepDropdown ? 'open' : ''}`}>▼</span>
              </button>

              {showSalesRepDropdown && (
                <div ref={salesRepDropdownRef} className='sales-rep-dropdown'>
                  <div className='sales-rep-dropdown-header'>
                    <h4>Filter by Sales Rep</h4>
                    <button className='select-all-btn' onClick={handleSelectAllSalesReps}>
                      {selectedSalesReps.length === availableSalesReps.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>

                  <div className='sales-rep-list'>
                    {availableSalesReps.map(rep => (
                      <label key={rep.id} className='sales-rep-item'>
                        <input
                          type='checkbox'
                          checked={selectedSalesReps.includes(rep.id)}
                          onChange={() => handleSalesRepToggle(rep.id)}
                        />
                        <div className='sales-rep-color-dot' style={{ backgroundColor: rep.color }} />
                        <span className='sales-rep-name'>{rep.name}</span>
                      </label>
                    ))}
                  </div>

                  {selectedSalesReps.length > 0 && selectedSalesReps.length < availableSalesReps.length && (
                    <div className='sales-rep-summary'>
                      <small>
                        Showing appointments for {selectedSalesReps.length} of {availableSalesReps.length} sales reps
                      </small>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <>
          {filteredEvents.length > 0 ? (
            <div className='appointments-table-wrapper'>
              <table className='appointments-table'>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Project Manager</th>
                    <th>Location</th>
                    <th>Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map(event => {
                    const startFormatted = formatDateTime(event.startDateTime)
                    const endFormatted = formatDateTime(event.endDateTime)
                    const status = formatStatus(event.appointmentStatus)

                    return (
                      <tr key={event.id} className={`appointment-row ${status.className}`}>
                        <td className='appointment-date'>{startFormatted.date}</td>
                        <td className='appointment-time'>
                          {startFormatted.time} - {endFormatted.time}
                        </td>
                        <td className='appointment-pm'>
                          <div className='pm-info'>
                            <div className='pm-color-dot' style={{ backgroundColor: event.calendar?.eventColor }} />
                            <span className='pm-name'>{event.calendar?.name}</span>
                          </div>
                        </td>
                        <td className='appointment-location'>
                          <span className='location-text' title={event.address || 'No address provided'}>
                            {event.address || 'No address'}
                          </span>
                        </td>
                        <td className='appointment-duration'>
                          {Math.round((event.endDateTime.getTime() - event.startDateTime.getTime()) / (1000 * 60))} min
                        </td>
                        <td className='appointment-status'>
                          <span className={`status-badge ${status.className}`}>{status.label}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className='no-appointments'>
              <p>
                No appointments scheduled for{' '}
                {selectedDateRange === 'selectedDate' && selectedDate
                  ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
                  : selectedDateRange === 'thisWeek'
                  ? 'this week'
                  : 'the next 2 weeks'}
                {selectedSalesReps.length > 0 &&
                  selectedSalesReps.length < calendars.length &&
                  ' with the selected sales reps'}
                .
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AppointmentsTable
