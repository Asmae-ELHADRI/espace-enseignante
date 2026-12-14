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
        attendance: prev.attendance.filter((entry) => entry.groupId !== id),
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
    attendance: data.attendance,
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
    saveAttendance,
    deleteAttendance,
    replaceAll,
    resetAll,
    markBackupDone,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
