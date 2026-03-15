# Team Calendar - Embedded Widgets

This project has been refactored to display a grid of embedded calendar booking widgets instead of a merged calendar view using react-big-calendar.

## Features

- **Grid Layout**: Displays individual calendar widgets in a responsive grid
- **Preserved Functionality**: All existing filters and selectors continue to work as intended
- **Embedded Booking**: Each calendar shows as an iframe with the booking widget from `https://api.leadconnectorhq.com/widget/booking/{calendar_id}`
- **Responsive Design**: Grid adapts to different screen sizes
- **Loading States**: Each calendar widget shows a loading spinner while loading
- **Filter Integration**: Area, Language, and Job filters work seamlessly with the new layout

## Architecture Changes

### What Changed
- Removed `react-big-calendar` dependency usage
- Replaced single merged calendar with grid of embedded iframes
- Removed `CalendarWrapper.tsx` component
- Updated CSS for grid layout and card design
- Added proper iframe loading states

### What Stayed the Same
- All filter functionality (`CalendarFilters.tsx`)
- Calendar visibility toggles
- Data fetching hooks and API calls
- Error and loading states for calendar data

## Technical Implementation

The main component `TeamCalendar.tsx` now:
1. Fetches calendar data using existing hooks
2. Applies filters exactly as before
3. Renders each calendar as an `EmbeddedCalendar` component
4. Each embedded calendar shows an iframe with the booking widget
5. Maintains all existing state management for visibility and filters

## CSS Structure

- `.calendars-grid`: Main grid container
- `.embedded-calendar-card`: Individual calendar card styling
- `.calendar-header`: Header with calendar info and color indicator
- `.calendar-iframe-container`: Container for the iframe with loading states

## Development

```bash
npm run dev
```

The application will start and display the new grid-based calendar interface. 