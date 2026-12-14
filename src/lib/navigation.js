import {
  ClipboardCheck,
  Database,
  GraduationCap,
  LayoutDashboard,
  Users,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/groupes', label: 'Groupes', icon: Users },
  { to: '/etudiants', label: 'Étudiants', icon: GraduationCap },
  { to: '/presences', label: 'Présences', icon: ClipboardCheck },
  { to: '/donnees', label: 'Gestion des données', icon: Database },
]
