const LOCATION_ID = 'nhmOlT2iResFf34cBf13'
const GROUP_ID = 'MA9wxzwrvKYICjisQVqd'

// Team member structure with metadata
interface TeamMember {
  user: {
    id: string
    name: string
  }
  calendar: {
    id: string
    widgetUri: string
  }
  metadata: {
    locationId: string
  }
}

export { LOCATION_ID, GROUP_ID }

export type { TeamMember }
