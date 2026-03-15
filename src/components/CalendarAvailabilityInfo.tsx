import { FC } from 'react'
import { CalendarData } from '../api/availabilityApi'
import { getAvailableDaysForCalendar, getAvailableTimeSlotsForDate } from '../utils/availabilityUtils'

interface CalendarAvailabilityInfoProps {
  calendar: CalendarData
  selectedDate?: Date | null
}

const CalendarAvailabilityInfo: FC<CalendarAvailabilityInfoProps> = ({ calendar, selectedDate }) => {
  const availableDays = getAvailableDaysForCalendar(calendar)
  const timeSlots = selectedDate ? getAvailableTimeSlotsForDate(calendar, selectedDate) : []

  if (!calendar.openHours || calendar.openHours.length === 0) {
    return (
      <div className='availability-info'>
        <div className='availability-status available'>✅ Always Available</div>
      </div>
    )
  }

  return (
    <div className='availability-info'>
      <div className='available-days'>
        <strong>Available Days:</strong>
        <div className='days-list'>
          {availableDays.length > 0 ? (
            availableDays.map(day => (
              <span key={day} className='day-badge'>
                {day}
              </span>
            ))
          ) : (
            <span className='no-availability'>No availability configured</span>
          )}
        </div>
      </div>

      {selectedDate && timeSlots.length > 0 && (
        <div className='selected-date-slots'>
          <strong>
            Available Times on{' '}
            {selectedDate.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
            :
          </strong>
          <div className='time-slots'>
            {timeSlots.map((slot, index) => (
              <span key={index} className='time-slot'>
                {slot.display}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default CalendarAvailabilityInfo
