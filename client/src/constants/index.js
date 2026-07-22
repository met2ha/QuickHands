export const API_BASE_URL = 'http://localhost:8000/api'

export const ROLES = {
  TASKOWNER: 'taskowner',
  QUICKPRO: 'quickpro',
  ADMIN: 'admin'
}

export const TASK_STATUS = {
  OPEN: 'open',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
}

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn'
}

export const STATUS_LABELS = {
  open: 'Open',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled'
}

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  TASKOWNER_DASHBOARD: '/taskowner/dashboard',
  TASKOWNER_CREATE_TASK: '/taskowner/create-task',
  TASKOWNER_MY_TASKS: '/taskowner/my-tasks',
  TASKOWNER_TASK_DETAIL: '/taskowner/tasks/:id',
  QUICKPRO_DASHBOARD: '/quickpro/dashboard',
  QUICKPRO_BROWSE_TASKS: '/quickpro/browse',
  QUICKPRO_MY_APPLICATIONS: '/quickpro/applications',
  QUICKPRO_TASK_DETAIL: '/quickpro/tasks/:id',
  PROFILE: '/profile',
}