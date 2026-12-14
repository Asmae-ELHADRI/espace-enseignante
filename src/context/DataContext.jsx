import { useCallback, useMemo, useState } from 'react'
import { DataContext } from './data-context'
import { nowISO, uid } from '@/lib/utils'
import * as storage from '@/services/storage'

export function DataProvider({ children }) {
  const [data, setData] = useState(() => storage.loadAll())

  const mutate = useCallback((updater) => {
    setData((prev) => {
      const next = updater(prev)
      storage.saveAll(next)
      return next
    })
  }, [])

  /* ------------------------------- Groupes ------------------------------ */

  const addGroup = useCallback(
    (payload) => {
      const group = storage.normalizeGroup({
        id: uid(),
        ...payload,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      })
      mutate((prev) => ({ ...prev, groups: [...prev.groups, group] }))
      return group
    },
    [mutate],
  )

  const updateGroup = useCallback(
    (id, payload) => {
      mutate((prev) => ({
        ...prev,
        groups: prev.groups.map((group) =>
          group.id === id
            ? storage.normalizeGroup({ ...group, ...payload, id, updatedAt: nowISO() })
            : group,
        ),
      }))
    },
    [mutate],
  )

  const deleteGroup = useCallback(
    (id) => {
      mutate((prev) => ({
        ...prev,
        groups: prev.groups.filter((group) => group.id !== id),
        students: prev.students.map((student) =>
          student.groupId === id ? { ...student, groupId: '' } : student,
        ),
        sessions: prev.sessions.filter((session) => session.groupId !== id),
        attendance: prev.attendance.filter((entry) => entry.groupId !== id),
        notes: prev.notes.filter((note) => note.groupId !== id),
      }))
    },
    [mutate],
  )

  /* ------------------------------ Étudiants ----------------------------- */

  const addStudent = useCallback(
    (payload) => {
      const student = storage.normalizeStudent({
        id: uid(),
        ...payload,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      })
      mutate((prev) => ({ ...prev, students: [...prev.students, student] }))
      return student
    },
    [mutate],
  )

  const updateStudent = useCallback(
    (id, payload) => {
      mutate((prev) => ({
        ...prev,
        students: prev.students.map((student) =>
          student.id === id
            ? storage.normalizeStudent({ ...student, ...payload, id, updatedAt: nowISO() })
            : student,
        ),
      }))
    },
    [mutate],
  )

  const deleteStudent = useCallback(
    (id) => {
      mutate((prev) => ({
        ...prev,
        students: prev.students.filter((student) => student.id !== id),
        attendance: prev.attendance.map((entry) =>
          entry.records.some((record) => record.studentId === id)
            ? {
                ...entry,
                records: entry.records.filter((record) => record.studentId !== id),
                updatedAt: nowISO(),
              }
            : entry,
        ),
      }))
    },
    [mutate],
  )

  /* ------------------------------- Séances ------------------------------ */

  const addSession = useCallback(
    (payload) => {
      const session = storage.normalizeSession({
        id: uid(),
        ...payload,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      })
      mutate((prev) => ({ ...prev, sessions: [...prev.sessions, session] }))
      return session
    },
    [mutate],
  )

  const updateSession = useCallback(
    (id, payload) => {
      mutate((prev) => ({
        ...prev,
        sessions: prev.sessions.map((session) =>
          session.id === id
            ? storage.normalizeSession({ ...session, ...payload, id, updatedAt: nowISO() })
            : session,
        ),
      }))
    },
    [mutate],
  )

  const deleteSession = useCallback(
    (id) => {
      mutate((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((session) => session.id !== id),
      }))
    },
    [mutate],
  )

  /* ------------------------------ Présences ----------------------------- */

  const saveAttendance = useCallback(
    (groupId, date, records) => {
      const existing = data.attendance.find(
        (entry) => entry.groupId === groupId && entry.date === date,
      )

      if (existing) {
        mutate((prev) => ({
          ...prev,
          attendance: prev.attendance.map((entry) =>
            entry.id === existing.id
              ? storage.normalizeAttendance({
                  ...entry,
                  records,
                  updatedAt: nowISO(),
                })
              : entry,
          ),
        }))
        return { created: false }
      }

      mutate((prev) => ({
        ...prev,
        attendance: [
          ...prev.attendance,
          storage.normalizeAttendance({
            id: uid(),
            groupId,
            date,
            records,
            createdAt: nowISO(),
            updatedAt: nowISO(),
          }),
        ],
      }))
      return { created: true }
    },
    [data.attendance, mutate],
  )

  const deleteAttendance = useCallback(
    (id) => {
      mutate((prev) => ({
        ...prev,
        attendance: prev.attendance.filter((entry) => entry.id !== id),
      }))
    },
    [mutate],
  )

  /* ----------------------- Suivi pédagogique (notes) -------------------- */

  const addNote = useCallback(
    (payload) => {
      const note = storage.normalizeNote({
        id: uid(),
        ...payload,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      })
      mutate((prev) => ({ ...prev, notes: [...prev.notes, note] }))
      return note
    },
    [mutate],
  )

  const updateNote = useCallback(
    (id, payload) => {
      mutate((prev) => ({
        ...prev,
        notes: prev.notes.map((note) =>
          note.id === id
            ? storage.normalizeNote({ ...note, ...payload, id, updatedAt: nowISO() })
            : note,
        ),
      }))
    },
    [mutate],
  )

  const deleteNote = useCallback(
    (id) => {
      mutate((prev) => ({
        ...prev,
        notes: prev.notes.filter((note) => note.id !== id),
      }))
    },
    [mutate],
  )

  /* --------------------------- Données globales ------------------------- */

  const replaceAll = useCallback(
    (next) => {
      mutate(() =>
        storage.normalizeData({
          ...next,
          meta: { ...next.meta, lastImportAt: nowISO() },
        }),
      )
    },
    [mutate],
  )

  const resetAll = useCallback(() => {
    mutate(() => storage.emptyData())
  }, [mutate])

  const markBackupDone = useCallback(() => {
    mutate((prev) => ({ ...prev, meta: { ...prev.meta, lastBackupAt: nowISO() } }))
  }, [mutate])

  const groupNameById = useMemo(() => {
    const map = new Map()
    data.groups.forEach((group) => map.set(group.id, group.name))
    return map
  }, [data.groups])

  const studentCountByGroup = useMemo(() => {
    const counts = new Map()
    data.students.forEach((student) => {
      if (!student.groupId) return
      counts.set(student.groupId, (counts.get(student.groupId) ?? 0) + 1)
    })
    return counts
  }, [data.students])

  const value = {
    groups: data.groups,
    students: data.students,
    sessions: data.sessions,
    attendance: data.attendance,
    notes: data.notes,
    meta: data.meta,
    storageAvailable: storage.storageAvailable,
    groupNameById,
    studentCountByGroup,
    addGroup,
    updateGroup,
    deleteGroup,
    addStudent,
    updateStudent,
    deleteStudent,
    addSession,
    updateSession,
    deleteSession,
    saveAttendance,
    deleteAttendance,
    addNote,
    updateNote,
    deleteNote,
    replaceAll,
    resetAll,
    markBackupDone,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
