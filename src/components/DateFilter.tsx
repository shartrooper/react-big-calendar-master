import { FC, useState, useEffect, useRef } from 'react'

interface DateFilterProps {
  selectedDate: Date | null
  selectedTime: string | null
  onDateChange: (date: Date | null) => void
  onTimeChange: (time: string | null) => void
  availableCount?: number
  totalCount?: number
  timeOptions?: Array<{ value: string; label: string }>
}

const DateFilter: FC<DateFilterProps> = ({
  selectedDate,
  selectedTime,
  onDateChange,
  onTimeChange,
  availableCount = 0,
  totalCount = 0,
  timeOptions = [],
}) => {
  const [showDatePicker, setShowDatePicker] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Debug logging
  useEffect(() => {
    console.log('DateFilter - Time options available:', timeOptions.length)
  }, [selectedDate, timeOptions])

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDatePicker(false)
      }
    }

    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDatePicker])

  // Format date for input
  const formatDateForInput = (date: Date | null): string => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Handle date input change
  const handleDateInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    if (value) {
      const newDate = new Date(value + 'T00:00:00')
      onDateChange(newDate)
      // Clear time selection when date changes
      onTimeChange(null)
    } else {
      onDateChange(null)
      onTimeChange(null)
    }
  }

  // Handle time selection change
  const handleTimeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    onTimeChange(value || null)
  }

  // Clear date and time filters
  const clearDateTimeFilter = () => {
    onDateChange(null)
    onTimeChange(null)
    setShowDatePicker(false)
  }

  // Format selected date for display
  const formatSelectedDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // Format selected time for display
  const formatSelectedTime = (time: string): string => {
    const option = timeOptions.find(opt => opt.value === time)
    return option ? option.label : time
  }

  // Get today's date in YYYY-MM-DD format for min attribute
  const getTodayForInput = (): string => {
    const today = new Date()
    return formatDateForInput(today)
  }

  const hasSelection = selectedDate || selectedTime

  return (
    <div className='date-filter'>
      <div className='date-filter-header'>
        <button
          className={`date-filter-toggle ${hasSelection ? 'active' : ''}`}
          onClick={() => setShowDatePicker(!showDatePicker)}
          type='button'
        >
          <span>📅 Filter by Date & Time</span>
          <span className={`dropdown-arrow ${showDatePicker ? 'open' : ''}`}>▼</span>
          {hasSelection && <span className='active-indicator'>●</span>}
        </button>

        {hasSelection && (
          <div className='date-filter-summary'>
            <span className='date-count'>
              {availableCount} of {totalCount} calendars available
            </span>
          </div>
        )}
      </div>

      {showDatePicker && (
        <div className='date-filter-dropdown' ref={dropdownRef}>
          <div className='date-time-inputs'>
            <div className='date-input-section'>
              <label htmlFor='availability-date' className='input-label'>
                Select Date:
              </label>
              <input
                id='availability-date'
                type='date'
                value={formatDateForInput(selectedDate)}
                onChange={handleDateInputChange}
                min={getTodayForInput()}
                className='date-input'
              />
            </div>

            <div className='time-input-section'>
              <label htmlFor='availability-time' className='input-label'>
                Select Time (Optional):
              </label>
              <select
                id='availability-time'
                value={selectedTime || ''}
                onChange={handleTimeChange}
                className='time-input'
                disabled={!selectedDate}
              >
                <option value=''>{!selectedDate ? 'Select a date first' : 'Any time'}</option>
                {selectedDate && timeOptions.length > 0 ? (
                  timeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))
                ) : selectedDate ? (
                  <option disabled>Loading available times...</option>
                ) : null}
              </select>
            </div>
          </div>

          {hasSelection && (
            <div className='selected-info'>
              <div className='selection-display'>
                {selectedDate && (
                  <div className='selected-item'>
                    <strong>Date:</strong>
                    <span className='selection-text'>{formatSelectedDate(selectedDate)}</span>
                  </div>
                )}
                {selectedTime && (
                  <div className='selected-item'>
                    <strong>Time:</strong>
                    <span className='selection-text'>{formatSelectedTime(selectedTime)}</span>
                  </div>
                )}
              </div>

              <div className='availability-summary'>
                <span className='availability-count'>
                  📊 {availableCount} calendar{availableCount !== 1 ? 's' : ''} available
                  {selectedTime ? ' at this time' : ' on this date'}
                </span>
              </div>

              <div className='filter-actions'>
                <button className='clear-filter-btn' onClick={clearDateTimeFilter} type='button'>
                  Clear Filter
                </button>
              </div>
            </div>
          )}

          {!hasSelection && (
            <div className='filter-help'>
              <p>
                💡 Select a date to see which calendars are available. Optionally select a time for more specific
                filtering.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DateFilter
