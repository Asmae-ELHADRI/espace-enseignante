import { nowISO, uid } from '@/lib/utils'

const PREFIX = 'dar-chabab'

export const STORAGE_KEYS = {
  groups: `${PREFIX}:groups`,
  students: `${PREFIX}:students`,
  sessions: `${PREFIX}:sessions`,
  attendance: `${PREFIX}:attendance`,
  notes: `${PREFIX}:notes`,
  meta: `${PREFIX}:meta`,
}

export const BACKUP_TYPE = 'espace-enseignante-dar-chabab-backup'
export const BACKUP_VERSION = 1

const COLLECTIONS = ['groups', 'students', 'sessions', 'attendance', 'notes']

export const storageAvailable = (() => {
  try {
    const probe = `${PREFIX}:__probe__`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
})()

function readJSON(key, fallback) {
  if (!storageAvailable) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null || raw === '') return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch (error) {
    console.warn(`[storage] Données illisibles pour la clé « ${key} ».`, error)
    return fallback
  }
}

function writeJSON(key, value) {
  if (!storageAvailable) return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`[storage] Impossible d'enregistrer la clé « ${key} ».`, error)
    return false
  }
}

/* ------------------------------------------------------------------ */
/* Normalisation — garantit des objets valides et typés               */
/* ------------------------------------------------------------------ */

const asString = (value) => {
  if (value === null || value === undefined) return ''
  return typeof value === 'string' ? value : String(value)
}

const trimmed = (value) => asString(value).trim()

function normalizeGroup(raw) {
  if (!raw || typeof raw !== 'object') return null
  const name = trimmed(raw.name)
  if (!name) return null
  return {
    id: trimmed(raw.id) || uid(),
    name,
    level: trimmed(raw.level),
    schedule: trimmed(raw.schedule),
    description: trimmed(raw.description),
    createdAt: trimmed(raw.createdAt) || nowISO(),
    updatedAt: trimmed(raw.updatedAt) || nowISO(),
  }
}

function normalizeStudent(raw) {
  if (!raw || typeof raw !== 'object') return null
  const fullName = trimmed(raw.fullName)
  if (!fullName) return null
  return {
    id: trimmed(raw.id) || uid(),
    fullName,
    groupId: trimmed(raw.groupId),
    contact: trimmed(raw.contact),
    createdAt: trimmed(raw.createdAt) || nowISO(),
    updatedAt: trimmed(raw.updatedAt) || nowISO(),
  }
}

function normalizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null
  const title = trimmed(raw.title)
  const date = trimmed(raw.date)
  if (!title && !date) return null
  const duration = Number(raw.duration)
  return {
    id: trimmed(raw.id) || uid(),
    groupId: trimmed(raw.groupId),
    date,
    title,
    duration: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : '',
    content: trimmed(raw.content),
    activities: trimmed(raw.activities),
    createdAt: trimmed(raw.createdAt) || nowISO(),
    updatedAt: trimmed(raw.updatedAt) || nowISO(),
  }
}

function normalizeAttendance(raw) {
  if (!raw || typeof raw !== 'object') return null
  const groupId = trimmed(raw.groupId)
  const date = trimmed(raw.date)
  if (!groupId || !date) return null
  const validStatuses = ['present', 'absent', 'late']
  const records = Array.isArray(raw.records)
    ? raw.records
        .filter((record) => record && typeof record === 'object')
        .map((record) => ({
          studentId: trimmed(record.studentId),
          status: validStatuses.includes(record.status) ? record.status : 'present',
        }))
        .filter((record) => record.studentId)
    : []
  return {
    id: trimmed(raw.id) || uid(),
    groupId,
    date,
    records,
    createdAt: trimmed(raw.createdAt) || nowISO(),
    updatedAt: trimmed(raw.updatedAt) || nowISO(),
  }
}

function normalizeNote(raw) {
  if (!raw || typeof raw !== 'object') return null
  const description = trimmed(raw.description)
  if (!description) return null
  return {
    id: trimmed(raw.id) || uid(),
    groupId: trimmed(raw.groupId),
    date: trimmed(raw.date),
    category: trimmed(raw.category) || 'Remarque générale',
    description,
    createdAt: trimmed(raw.createdAt) || nowISO(),
    updatedAt: trimmed(raw.updatedAt) || nowISO(),
  }
}

function normalizeMeta(raw) {
  if (!raw || typeof raw !== 'object') {
    return { lastBackupAt: null, lastImportAt: null }
  }
  return {
    lastBackupAt: trimmed(raw.lastBackupAt) || null,
    lastImportAt: trimmed(raw.lastImportAt) || null,
  }
}

function normalizeList(value, normalizer) {
  if (!Array.isArray(value)) return []
  return value.map((item) => normalizer(item)).filter(Boolean)
}

/* ------------------------------------------------------------------ */
/* API publique                                                       */
/* ------------------------------------------------------------------ */

export function emptyData() {
  return {
    groups: [],
    students: [],
    sessions: [],
    attendance: [],
    notes: [],
    meta: { lastBackupAt: null, lastImportAt: null },
  }
}

export function normalizeData(source) {
  const input = source && typeof source === 'object' ? source : {}
  return {
    groups: normalizeList(input.groups, normalizeGroup),
    students: normalizeList(input.students, normalizeStudent),
    sessions: normalizeList(input.sessions, normalizeSession),
    attendance: normalizeList(input.attendance, normalizeAttendance),
    notes: normalizeList(input.notes, normalizeNote),
    meta: normalizeMeta(input.meta),
  }
}

export function loadAll() {
  return {
    groups: normalizeList(readJSON(STORAGE_KEYS.groups, []), normalizeGroup),
    students: normalizeList(readJSON(STORAGE_KEYS.students, []), normalizeStudent),
    sessions: normalizeList(readJSON(STORAGE_KEYS.sessions, []), normalizeSession),
    attendance: normalizeList(readJSON(STORAGE_KEYS.attendance, []), normalizeAttendance),
    notes: normalizeList(readJSON(STORAGE_KEYS.notes, []), normalizeNote),
    meta: normalizeMeta(readJSON(STORAGE_KEYS.meta, {})),
  }
}

export function saveAll(data) {
  let ok = true
  COLLECTIONS.forEach((key) => {
    if (!writeJSON(STORAGE_KEYS[key], data[key] ?? [])) ok = false
  })
  if (!writeJSON(STORAGE_KEYS.meta, data.meta ?? {})) ok = false
  return ok
}

export function clearAll() {
  if (!storageAvailable) return
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key)
    } catch (error) {
      console.warn(`[storage] Impossible de supprimer la clé « ${key} ».`, error)
    }
  })
}

/**
 * Valide la structure d'une sauvegarde importée avant tout remplacement.
 * Accepte un format imbriqué ({ data: {...} }) ou à plat.
 */
export function validateBackup(payload) {
  const errors = []

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valid: false,
      errors: ['Le fichier ne contient pas une sauvegarde valide.'],
    }
  }

  const source =
    payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
      ? payload.data
      : payload

  COLLECTIONS.forEach((key) => {
    if (source[key] !== undefined && !Array.isArray(source[key])) {
      errors.push(`La section « ${key} » est invalide : un tableau est attendu.`)
    }
  })

  const hasAnyCollection = COLLECTIONS.some((key) => Array.isArray(source[key]))
  if (!hasAnyCollection) {
    errors.push('Aucune donnée reconnaissable n’a été trouvée dans le fichier.')
  }

  if (errors.length > 0) {
    return { valid: false, errors }
  }

  return { valid: true, errors: [], data: normalizeData(source) }
}

export {
  normalizeGroup,
  normalizeStudent,
  normalizeSession,
  normalizeAttendance,
  normalizeNote,
}
