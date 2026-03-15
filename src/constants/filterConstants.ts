// Filter categories configuration
export const FILTER_CATEGORIES = {
  AREA: 'Area',
  LANGUAGE: 'Language',
  JOB: 'Job',
  ATTENDANCE: 'Attendance',
} as const

// Available filter options for each category
export const FILTER_OPTIONS = {
  [FILTER_CATEGORIES.AREA]: [
    'Palm Beach County',
    'North Palm Beach County',
    'Miami-Dade',
    'Broward County',
    'Keys',
    'Martin County',
    'Fort Pierce (Saint Lucie County)',
  ],
  [FILTER_CATEGORIES.LANGUAGE]: ['Spanish', 'English'],
  [FILTER_CATEGORIES.JOB]: ['Roofing', 'Doors&Windows'],
  [FILTER_CATEGORIES.ATTENDANCE]: ['One Leg', 'Two Leg'],
} as const

// Calendar configurations mapping each calendar ID to its tags
export const CALENDAR_CONFIGURATIONS: Record<string, string[]> = {
  // Michael Palmer (ENG/SPA) – Fort Lauderdale
  '44AAOwab59iKYSe0ukK8': [
    'Broward County',
    'Palm Beach County',
    'Miami-Dade',
    'Martin County',
    'Fort Pierce (Saint Lucie County)',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Robert Albolino (ENG Only) - Sunrise
  '493JYuDdUusoVaFAclCp': [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'Fort Pierce (Saint Lucie County)',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Staging Calendar - IdZRUtYOQkyVJinqeaYl
  '4AvdEunY4B4c4PDFi22s': [
    'Palm Beach County',
    'Broward County',
    'Miami-Dade',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Joshua Gower (ENG/SPA) - Miami
  BYk59hFokXpoz66f5wiN: [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'Keys',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Domenico Luisi (ENG/SPA) - Kendall
  HMZ8GwDCShw7PbN5HP6y: [
    'Broward County',
    'Miami-Dade',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Oscar Alvarez (ENG/SPA) - Sunrise
  JmWHh3cjTnmAyI20ykhe: [
    'Palm Beach County',
    'Miami-Dade',
    'Broward County',
    'Martin County',
    'Fort Pierce (Saint Lucie County)',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Larry Betancourt (ENG/SPA) - Miami
  LK9wcd1C9gjZ6gNJxH2T: [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'Martin County',
    'Fort Pierce (Saint Lucie County)',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Anthony Martinez (ENG/SPA) - Miami
  LrIIwxDo1wM6XoxZtcmP: [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'Keys',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Amy Balino (ENG Only) - Tamarac
  QGwzyt6nV7YAUM1E3gs2: [
    'Broward County',
    'Palm Beach County',
    'Martin County',
    'Fort Pierce (Saint Lucie County)',
    'english',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Mario Reynolds's Personal Calendar
  RpnEdJBEXhGOimin5Nml: [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Eric Synder Safeguard Impact
  TdkSUhAXucLrtO3owK7J: [
    'Palm Beach County',
    'Broward County',
    'Miami-Dade',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // KLL Appointments
  Z0s3qLeQ8uktMo7k5k89: [
    'Palm Beach County',
    'Broward County',
    'Miami-Dade',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Gary Cividanes's (ENG Only) - West Palm Beach
  u5dU43WZa29LihOSEi16: [
    'Palm Beach County',
    'Broward County',
    'english',
    'doors&windows',
    'roofing',
    'one leg',
    'two leg',
  ],
  // Luis Miranda (ENG/SPA) - Hialeah
  ype0GzIvKM9ZvmnKeQUx: [
    'Miami-Dade',
    'Broward County',
    'Palm Beach County',
    'english',
    'spanish',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
  // Stacy Sahli (ENG only) - Hollywood
  zSCVO5ZPsShT8hN3s2z5: [
    'Palm Beach County',
    'Broward County',
    'Miami-Dade',
    'english',
    'roofing',
    'doors&windows',
    'one leg',
    'two leg',
  ],
}

// Helper function to normalize filter values for comparison (case-insensitive)
export const normalizeFilterValue = (value: string): string => {
  return value.toLowerCase().trim()
}

// Helper function to check if a calendar matches selected filters
export const doesCalendarMatchFilters = (calendarId: string, selectedFilters: Record<string, string[]>): boolean => {
  const calendarTags = CALENDAR_CONFIGURATIONS[calendarId]
  if (!calendarTags) return false

  // Normalize calendar tags for comparison
  const normalizedCalendarTags = calendarTags.map(normalizeFilterValue)

  // Check each filter category
  for (const [, filters] of Object.entries(selectedFilters)) {
    if (filters.length === 0) continue // Skip empty filter categories

    // For each selected filter in this category, check if calendar has ALL matching tags
    const hasAllFiltersInCategory = filters.every(filter =>
      normalizedCalendarTags.includes(normalizeFilterValue(filter))
    )

    // If calendar doesn't match ALL filters in this category, it's excluded
    if (!hasAllFiltersInCategory) {
      return false
    }
  }

  return true
}
