import {
  CalendarDays,
  ClipboardCheck,
  Database,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Users,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/groupes', label: 'Groupes', icon: Users },
  { to: '/etudiants', label: 'Étudiants', icon: GraduationCap },
  { to: '/presences', label: 'Présences', icon: ClipboardCheck },
  { to: '/seances', label: 'Séances', icon: CalendarDays },
  { to: '/suivi', label: 'Suivi pédagogique', icon: NotebookPen },
  { to: '/donnees', label: 'Gestion des données', icon: Database },
]
