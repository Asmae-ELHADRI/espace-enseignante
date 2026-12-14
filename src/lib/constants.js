export const APP_NAME = 'Espace Enseignante'
export const APP_SUBTITLE = 'Dar Chabab'

export const GROUP_LEVELS = [
  'Débutant',
  'Intermédiaire',
  'Avancé',
  'Primaire',
  'Collège',
  'Lycée',
  'Autre',
]

export const NOTE_CATEGORIES = [
  'Progression',
  'À revoir',
  'Activité',
  'Remarque générale',
]

export const ATTENDANCE_STATUSES = [
  { value: 'present', label: 'Présent' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'En retard' },
]

export const ATTENDANCE_STATUS_MAP = ATTENDANCE_STATUSES.reduce(
  (acc, status) => ({ ...acc, [status.value]: status }),
  {},
)

export const ATTENDANCE_STATUS_CLASSES = {
  present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  absent: 'bg-red-50 text-red-700 border-red-200',
  late: 'bg-amber-50 text-amber-700 border-amber-200',
}

export const NOTE_CATEGORY_CLASSES = {
  Progression: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'À revoir': 'bg-red-50 text-red-700 border-red-200',
  Activité: 'bg-accent-50 text-accent-700 border-accent-200',
  'Remarque générale': 'bg-navy-50 text-navy-600 border-navy-200',
}

export const BACKUP_REMINDER_DAYS = 7
