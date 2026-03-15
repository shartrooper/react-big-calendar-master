import { FC, useState, useRef, useEffect } from 'react'
import { FILTER_CATEGORIES, FILTER_OPTIONS } from '../constants/filterConstants'

interface CalendarFiltersProps {
  selectedFilters: Record<string, string[]>
  onFiltersChange: (filters: Record<string, string[]>) => void
  calendarsCount?: number
  filteredCount?: number
}

const CalendarFilters: FC<CalendarFiltersProps> = ({
  selectedFilters,
  onFiltersChange,
  calendarsCount = 0,
  filteredCount = 0,
}) => {
  const [showFilters, setShowFilters] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowFilters(false)
      }
    }

    if (showFilters) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showFilters])

  // Handle filter selection
  const handleFilterToggle = (category: string, value: string) => {
    const currentFilters = selectedFilters[category] || []
    let updatedFilters: string[]

    if (currentFilters.includes(value)) {
      // Remove filter
      updatedFilters = currentFilters.filter(f => f !== value)
    } else {
      // Add filter
      updatedFilters = [...currentFilters, value]
    }

    onFiltersChange({
      ...selectedFilters,
      [category]: updatedFilters,
    })
  }

  // Clear all filters
  const handleClearAll = () => {
    onFiltersChange({
      [FILTER_CATEGORIES.AREA]: [],
      [FILTER_CATEGORIES.LANGUAGE]: [],
      [FILTER_CATEGORIES.JOB]: [],
    })
  }

  // Check if any filters are selected
  const hasActiveFilters = Object.values(selectedFilters).some(filters => filters.length > 0)

  return (
    <div className='calendar-filters'>
      <div className='filters-header'>
        <button className='filters-toggle' onClick={() => setShowFilters(!showFilters)} type='button'>
          <span>🔍 Filters</span>
          <span className={`dropdown-arrow ${showFilters ? 'open' : ''}`}>▼</span>
          {hasActiveFilters && <span className='active-indicator'>●</span>}
        </button>

        <div className='filter-summary'>
          {hasActiveFilters && (
            <span className='filter-count'>
              Showing {filteredCount} of {calendarsCount} calendars
            </span>
          )}
        </div>
      </div>

      {showFilters && (
        <div className='filters-dropdown' ref={dropdownRef}>
          <div className='filters-grid'>
            {Object.entries(FILTER_CATEGORIES).map(([categoryKey, categoryName]) => {
              const options = FILTER_OPTIONS[categoryName as keyof typeof FILTER_OPTIONS]

              return (
                <div key={categoryKey} className='filter-category'>
                  <h4 className='filter-category-title'>{categoryName}</h4>
                  <div className='filter-options'>
                    {(options as readonly string[]).map((option: string) => {
                      const isSelected = selectedFilters[categoryName]?.includes(option) || false
                      return (
                        <label key={option} className='filter-option'>
                          <input
                            type='checkbox'
                            checked={isSelected}
                            onChange={() => handleFilterToggle(categoryName, option)}
                          />
                          <span className='filter-option-text'>{option}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Filter actions */}
          <div className='filter-actions'>
            {hasActiveFilters && (
              <button className='clear-filters-btn' onClick={handleClearAll} type='button'>
                Clear All Filters
              </button>
            )}
          </div>

          {/* Active filters summary */}
          {hasActiveFilters && (
            <div className='active-filters-summary'>
              <h5>Active Filters:</h5>
              <div className='active-filters-list'>
                {Object.entries(selectedFilters).map(([category, filters]) =>
                  filters.length > 0 ? (
                    <div key={category} className='active-filter-group'>
                      <strong>{category}:</strong> {filters.join(', ')}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CalendarFilters
