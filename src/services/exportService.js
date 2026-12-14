import { ATTENDANCE_STATUS_MAP } from '@/lib/constants'
import { todayISO } from '@/lib/utils'
import { BACKUP_TYPE, BACKUP_VERSION } from './storage'

export function downloadFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function buildBackupPayload(data) {
  return {
    type: BACKUP_TYPE,
    version: BACKUP_VERSION,
    app: 'Espace Enseignante – Dar Chabab',
    exportedAt: new Date().toISOString(),
    data: {
      groups: data.groups ?? [],
      students: data.students ?? [],
      sessions: data.sessions ?? [],
      attendance: data.attendance ?? [],
      notes: data.notes ?? [],
    },
  }
}

export function exportBackupToFile(data) {
  const payload = buildBackupPayload(data)
  downloadFile(
    `sauvegarde-dar-chabab-${todayISO()}.json`,
    JSON.stringify(payload, null, 2),
    'application/json',
  )
  return payload
}

export function readJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)))
      } catch {
        reject(new Error('Le fichier sélectionné n’est pas un JSON valide.'))
      }
    }
    reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'))
    reader.readAsText(file)
  })
}

function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

export function buildAttendanceCSV({ groupName, date, rows }) {
  const header = ['Groupe', 'Date', 'Élève', 'Statut']
  const lines = rows.map((row) => [
    groupName,
    date,
    row.studentName,
    ATTENDANCE_STATUS_MAP[row.status]?.label ?? row.status,
  ])
  const allRows = [header, ...lines]
  // BOM + point-virgule : compatible avec Excel en configuration française.
  return `\uFEFF${allRows.map((cells) => cells.map(csvCell).join(';')).join('\r\n')}`
}

export function exportAttendanceCSV({ groupName, date, rows }) {
  const csv = buildAttendanceCSV({ groupName, date, rows })
  const safeGroup = groupName.replace(/[^\w-]+/g, '-').toLowerCase()
  downloadFile(
    `presences-${safeGroup}-${date || todayISO()}.csv`,
    csv,
    'text/csv;charset=utf-8;',
  )
}
