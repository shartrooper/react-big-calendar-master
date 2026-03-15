import { AppointmentStatus } from '../api/availabilityApi'

// Appointment status visual configuration
export const APPOINTMENT_STATUS_CONFIG: Record<
  AppointmentStatus,
  {
    icon: string
    color: string
    backgroundColor: string
    label: string
  }
> = {
  confirmed: {
    icon: '✓',
    color: '#fff',
    backgroundColor: '#28a745', // Green
    label: 'Confirmed',
  },
  cancelled: {
    icon: '✗',
    color: '#fff',
    backgroundColor: '#6c757d', // Gray
    label: 'Cancelled',
  },
  showed: {
    icon: '👤',
    color: '#fff',
    backgroundColor: '#17a2b8', // Blue
    label: 'Showed',
  },
  no_show: {
    icon: '❌',
    color: '#fff',
    backgroundColor: '#dc3545', // Red
    label: 'No Show',
  },
  invalid: {
    icon: '⚠',
    color: '#fff',
    backgroundColor: '#ffc107', // Yellow
    label: 'Invalid',
  },
  unconfirmed: {
    icon: '?',
    color: '#fff',
    backgroundColor: '#6f42c1', // Purple
    label: 'Unconfirmed',
  },
}

// Helper function to get status config
export const getAppointmentStatusConfig = (status: AppointmentStatus) => {
  return APPOINTMENT_STATUS_CONFIG[status] || APPOINTMENT_STATUS_CONFIG.unconfirmed
}
