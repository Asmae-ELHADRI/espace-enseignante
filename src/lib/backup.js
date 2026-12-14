import { BACKUP_REMINDER_DAYS } from './constants'

const DAY_MS = 24 * 60 * 60 * 1000

export function getBackupStatus(lastBackupAt) {
  if (!lastBackupAt) {
    return {
      needed: true,
      days: null,
      message: 'Aucune sauvegarde enregistrée',
    }
  }

  const last = new Date(lastBackupAt)
  if (Number.isNaN(last.getTime())) {
    return {
      needed: true,
      days: null,
      message: 'Aucune sauvegarde enregistrée',
    }
  }

  const days = Math.max(0, Math.floor((Date.now() - last.getTime()) / DAY_MS))

  if (days >= BACKUP_REMINDER_DAYS) {
    return {
      needed: true,
      days,
      message: `Dernière sauvegarde il y a ${days} jour${days > 1 ? 's' : ''}`,
    }
  }

  return {
    needed: false,
    days,
    message:
      days === 0
        ? 'Sauvegarde effectuée aujourd’hui'
        : `Sauvegarde il y a ${days} jour${days > 1 ? 's' : ''}`,
  }
}
