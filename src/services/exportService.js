import { ATTENDANCE_STATUS_MAP } from '@/lib/constants'
import { formatShortDate, todayISO } from '@/lib/utils'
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
      attendance: data.attendance ?? [],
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

/**
 * Rapport de présences d'un groupe : une colonne par séance, un récapitulatif
 * par élève (présents, absents, retards, taux). Destiné à l'administrateur.
 */
export function buildGroupAttendanceCSV({ groupName, entries, studentsById }) {
  const sortedEntries = [...entries].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  )
  const dates = [...new Set(sortedEntries.map((entry) => entry.date))]

  const studentIds = []
  const seen = new Set()
  sortedEntries.forEach((entry) => {
    entry.records.forEach((record) => {
      if (!seen.has(record.studentId)) {
        seen.add(record.studentId)
        studentIds.push(record.studentId)
      }
    })
  })

  const students = studentIds
    .map((studentId) => {
      const statusByDate = {}
      sortedEntries.forEach((entry) => {
        const record = entry.records.find((item) => item.studentId === studentId)
        if (record) statusByDate[entry.date] = record.status
      })
      return {
        name: studentsById?.get(studentId)?.fullName ?? 'Élève supprimé',
        schoolLevel: studentsById?.get(studentId)?.schoolLevel ?? '',
        statusByDate,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  const header = [
    'Élève',
    'Degré scolaire',
    ...dates.map((date, index) => `Séance ${index + 1} (${formatShortDate(date)})`),
    'Présents',
    'Absents',
    'Retards',
    'Taux de présence',
  ]

  const rows = students.map((student) => {
    const counts = { present: 0, absent: 0, late: 0 }
    const cells = dates.map((date) => {
      const status = student.statusByDate[date]
      if (status && counts[status] !== undefined) counts[status] += 1
      return status ? (ATTENDANCE_STATUS_MAP[status]?.label ?? status) : '—'
    })
    const total = counts.present + counts.absent + counts.late
    const rate = total > 0 ? `${Math.round(((counts.present + counts.late) / total) * 100)} %` : '—'
    return [
      student.name,
      student.schoolLevel || '—',
      ...cells,
      counts.present,
      counts.absent,
      counts.late,
      rate,
    ]
  })

  const allRows = [
    [`Rapport de présences — ${groupName}`],
    [`Nombre de séances : ${dates.length}`],
    [],
    header,
    ...rows,
  ]
  // BOM + point-virgule : compatible avec Excel en configuration française.
  return `\uFEFF${allRows.map((cells) => cells.map(csvCell).join(';')).join('\r\n')}`
}

export function exportGroupAttendanceCSV({ groupName, entries, studentsById }) {
  const csv = buildGroupAttendanceCSV({ groupName, entries, studentsById })
  const safeGroup = groupName.replace(/[^\w-]+/g, '-').toLowerCase()
  downloadFile(`presences-${safeGroup}-${todayISO()}.csv`, csv, 'text/csv;charset=utf-8;')
}
