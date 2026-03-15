import { FC, useMemo, useState } from 'react'
import { useAppointmentEvents, getDateRangeInfo, AppointmentDateRange } from '../hooks/useAvailabilityData'
import { CalendarData } from '../api/availabilityApi'

interface WeeklyAppointmentCountProps {
  calendars: CalendarData[]
}

const WeeklyAppointmentCount: FC<WeeklyAppointmentCountProps> = ({ calendars }) => {
  const [selectedDateRange, setSelectedDateRange] = useState<AppointmentDateRange>('thisWeek')
  const { data: appointmentEvents, isLoading, isError } = useAppointmentEvents(selectedDateRange)
  const dateRangeInfo = getDateRangeInfo(selectedDateRange)

  // Calculate appointment counts by calendar
  const appointmentCounts = useMemo(() => {
    if (!appointmentEvents || !calendars) return {}

    const counts: Record<string, number> = {}

    // Initialize counts for all calendars
    calendars.forEach(calendar => {
      counts[calendar.id] = 0
    })

    // Count events by calendar ID
    appointmentEvents.forEach(event => {
      if (counts.hasOwnProperty(event.calendarId)) {
        counts[event.calendarId]++
      }
    })

    return counts
  }, [appointmentEvents, calendars])

  // Get total appointments for the selected period
  const totalAppointments = useMemo(() => {
    return Object.values(appointmentCounts).reduce((sum, count) => sum + count, 0)
  }, [appointmentCounts])

  if (isLoading) {
    return (
      <div className='weekly-appointments-loading'>
        <div className='appointments-header'>
          <h3>📅 {dateRangeInfo.label} Appointments</h3>
          <div className='date-range-toggle'>
            <button
              className={`date-range-btn ${selectedDateRange === 'thisWeek' ? 'active' : ''}`}
              onClick={() => setSelectedDateRange('thisWeek')}
            >
              This Week
            </button>
            <button
              className={`date-range-btn ${selectedDateRange === 'next2Weeks' ? 'active' : ''}`}
              onClick={() => setSelectedDateRange('next2Weeks')}
            >
              Next 2 Weeks
            </button>
          </div>
        </div>
        <p>Loading appointment data...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className='weekly-appointments-error'>
        <div className='appointments-header'>
          <h3>📅 {dateRangeInfo.label} Appointments</h3>
          <div className='date-range-toggle'>
            <button
              className={`date-range-btn ${selectedDateRange === 'thisWeek' ? 'active' : ''}`}
              onClick={() => setSelectedDateRange('thisWeek')}
            >
              This Week
            </button>
            <button
              className={`date-range-btn ${selectedDateRange === 'next2Weeks' ? 'active' : ''}`}
              onClick={() => setSelectedDateRange('next2Weeks')}
            >
              Next 2 Weeks
            </button>
          </div>
        </div>
        <p>Error loading appointments</p>
      </div>
    )
  }

  return (
    <div className='weekly-appointments-dashboard'>
      <div className='appointments-header'>
        <div className='appointments-title'>
          <h3>
            📅 {dateRangeInfo.label} Appointments ({totalAppointments} total)
          </h3>
          <p className='date-range-description'>{dateRangeInfo.description}</p>
        </div>
        <div className='date-range-toggle'>
          <button
            className={`date-range-btn ${selectedDateRange === 'thisWeek' ? 'active' : ''}`}
            onClick={() => setSelectedDateRange('thisWeek')}
          >
            This Week
          </button>
          <button
            className={`date-range-btn ${selectedDateRange === 'next2Weeks' ? 'active' : ''}`}
            onClick={() => setSelectedDateRange('next2Weeks')}
          >
            Next 2 Weeks
          </button>
        </div>
      </div>

      {totalAppointments > 0 ? (
        <div className='appointment-counts-grid'>
          {calendars
            .filter(calendar => appointmentCounts[calendar.id] > 0)
            .sort((a, b) => appointmentCounts[b.id] - appointmentCounts[a.id])
            .map(calendar => (
              <div key={calendar.id} className='appointment-count-item'>
                <div className='calendar-color-dot' style={{ backgroundColor: calendar.eventColor }} />
                <span className='calendar-name'>{calendar.name}</span>
                <span className='appointment-count'>{appointmentCounts[calendar.id]}</span>
              </div>
            ))}
        </div>
      ) : (
        <p className='no-appointments-message'>
          No appointments scheduled for {dateRangeInfo.label.toLowerCase()} yet.
        </p>
      )}
    </div>
  )
}

export default WeeklyAppointmentCount
