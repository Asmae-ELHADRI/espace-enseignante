import { useMemo, useState } from 'react'
import {
  CalendarPlus,
  CheckCheck,
  ClipboardCheck,
  Download,
  FolderOpen,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import Button from '@/components/Button'
import { Card, CardHeader } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import { Field, Input, Select } from '@/components/Field'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { ATTENDANCE_STATUSES } from '@/lib/constants'
import { cn, formatShortDate, initials, todayISO } from '@/lib/utils'
import { exportGroupAttendanceCSV } from '@/services/exportService'

const STATUS_SELECT_CLASSES = {
  present: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70',
  absent: 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100/70',
  late: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100/70',
}

export default function Attendance() {
  const { groups, students, attendance, groupNameById, saveAttendance, deleteAttendance } =
    useData()
  const toast = useToast()
  const confirm = useConfirm()

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [newDate, setNewDate] = useState(todayISO())

  const studentsById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )

  const groupStudents = useMemo(
    () =>
      students
        .filter((student) => student.groupId === selectedGroupId)
        .sort((a, b) => a.fullName.localeCompare(b.fullName, 'fr')),
    [students, selectedGroupId],
  )

  const groupEntries = useMemo(
    () =>
      attendance
        .filter((entry) => entry.groupId === selectedGroupId)
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
    [attendance, selectedGroupId],
  )

  const entryByDate = useMemo(() => {
    const map = new Map()
    groupEntries.forEach((entry) => map.set(entry.date, entry))
    return map
  }, [groupEntries])

  const dates = useMemo(() => groupEntries.map((entry) => entry.date), [groupEntries])

  const statusAt = (date, studentId) => {
    const record = entryByDate.get(date)?.records.find((item) => item.studentId === studentId)
    return record?.status ?? 'present'
  }

  const studentTotals = useMemo(() => {
    const map = new Map()
    groupStudents.forEach((student) => {
      const counts = { present: 0, absent: 0, late: 0 }
      groupEntries.forEach((entry) => {
        const record = entry.records.find((item) => item.studentId === student.id)
        const status = record?.status ?? 'present'
        if (counts[status] !== undefined) counts[status] += 1
      })
      const total = counts.present + counts.absent + counts.late
      map.set(student.id, {
        ...counts,
        total,
        rate: total > 0 ? Math.round(((counts.present + counts.late) / total) * 100) : 0,
      })
    })
    return map
  }, [groupStudents, groupEntries])

  const groupTotals = useMemo(() => {
    let present = 0
    let absent = 0
    let late = 0
    studentTotals.forEach((count) => {
      present += count.present
      absent += count.absent
      late += count.late
    })
    const total = present + absent + late
    return {
      present,
      absent,
      late,
      total,
      rate: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
      sessions: dates.length,
    }
  }, [studentTotals, dates])

  const handleAddSession = () => {
    if (!selectedGroupId) {
      toast.error('Sélectionnez d’abord un groupe.')
      return
    }
    if (groupStudents.length === 0) {
      toast.error('Ce groupe ne contient aucun élève.')
      return
    }
    if (!newDate) {
      toast.error('Choisissez une date pour la nouvelle séance.')
      return
    }
    if (entryByDate.has(newDate)) {
      toast.error('Une séance existe déjà à cette date pour ce groupe.')
      return
    }
    saveAttendance(
      selectedGroupId,
      newDate,
      groupStudents.map((student) => ({ studentId: student.id, status: 'present' })),
    )
    toast.success(`Séance du ${formatShortDate(newDate)} ajoutée.`)
  }

  const handleCellChange = (date, studentId, status) => {
    const entry = entryByDate.get(date)
    const known = new Set(groupStudents.map((student) => student.id))
    const kept = entry ? entry.records.filter((record) => !known.has(record.studentId)) : []
    const records = [
      ...groupStudents.map((student) => ({
        studentId: student.id,
        status: student.id === studentId ? status : statusAt(date, student.id),
      })),
      ...kept,
    ]
    saveAttendance(selectedGroupId, date, records)
  }

  const handleDeleteSession = async (date) => {
    const entry = entryByDate.get(date)
    if (!entry) return
    const groupName = groupNameById.get(selectedGroupId) ?? 'ce groupe'
    const accepted = await confirm({
      title: 'Supprimer la séance',
      message: `La séance du ${formatShortDate(date)} pour « ${groupName} » sera définitivement supprimée.`,
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteAttendance(entry.id)
    toast.success('Séance supprimée.')
  }

  const handleExportGroup = () => {
    if (!selectedGroupId) {
      toast.error('Sélectionnez d’abord un groupe.')
      return
    }
    if (groupEntries.length === 0) {
      toast.error('Aucune séance à exporter pour ce groupe.')
      return
    }
    exportGroupAttendanceCSV({
      groupName: groupNameById.get(selectedGroupId) ?? 'groupe',
      entries: groupEntries,
      studentsById,
    })
    toast.success('Fichier CSV du groupe exporté (toutes les séances).')
  }

  const ready = Boolean(selectedGroupId && groupStudents.length > 0)
  const hasSessions = dates.length > 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Présences"
        description="Une seule liste par groupe : ajoutez les séances et pointez les élèves, puis exportez le tout en un seul fichier."
      />

      <Card>
        <CardHeader
          icon={Users}
          title="Sélection du groupe"
          description="Choisissez un groupe, ajoutez une séance, ou exportez toutes les présences du groupe."
        />
        <div className="grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Groupe" htmlFor="attendance-group">
              <Select
                id="attendance-group"
                value={selectedGroupId}
                onChange={(event) => setSelectedGroupId(event.target.value)}
              >
                <option value="">Sélectionner un groupe</option>
                {sortedGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Nouvelle séance"
              htmlFor="attendance-date"
              hint="La séance est créée avec tous les élèves présents par défaut."
            >
              <Input
                id="attendance-date"
                type="date"
                value={newDate}
                onChange={(event) => setNewDate(event.target.value)}
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <Button icon={CalendarPlus} onClick={handleAddSession} disabled={!ready || !newDate}>
              Ajouter la séance
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              onClick={handleExportGroup}
              disabled={!selectedGroupId || !hasSessions}
            >
              Exporter le groupe (CSV)
            </Button>
          </div>
        </div>
      </Card>

      {groups.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun groupe disponible"
          description="Créez d’abord un groupe et ajoutez-y des élèves pour pouvoir saisir les présences."
        />
      ) : !selectedGroupId ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Sélectionnez un groupe"
          description="Choisissez un groupe pour afficher la liste unique de ses séances et de ses élèves."
        />
      ) : groupStudents.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="Ce groupe ne contient aucun élève"
          description="Ajoutez des élèves à ce groupe depuis la page « Étudiants » avant de saisir les présences."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              label="Élèves du groupe"
              value={groupStudents.length}
              tone="navy"
            />
            <StatCard
              icon={CalendarPlus}
              label="Séances enregistrées"
              value={groupTotals.sessions}
              tone="accent"
            />
            <StatCard
              icon={ClipboardCheck}
              label="Présents (cumul)"
              value={groupTotals.present}
              hint={`${groupTotals.absent} absent(s), ${groupTotals.late} retard(s)`}
              tone="emerald"
            />
            <StatCard
              icon={CheckCheck}
              label="Taux de présence"
              value={`${groupTotals.rate} %`}
              hint="Présents et retards inclus"
              tone="amber"
            />
          </div>

          {!hasSessions ? (
            <EmptyState
              icon={CalendarPlus}
              title="Aucune séance enregistrée"
              description="Choisissez une date ci-dessus puis cliquez sur « Ajouter la séance » pour créer la première colonne."
            />
          ) : (
            <Card className="overflow-hidden">
              <CardHeader
                icon={ClipboardCheck}
                title={`${groupNameById.get(selectedGroupId) ?? 'Groupe'}`}
                description={`${groupTotals.sessions} séance${groupTotals.sessions > 1 ? 's' : ''} — chaque colonne est une séance, modifiez le statut directement dans la liste.`}
              />
              <div className="max-h-[70vh] overflow-auto">
                <table className="w-full border-collapse text-sm">
                  <thead className="sticky top-0 z-20">
                    <tr className="border-b border-line bg-navy-50/90 text-xs font-semibold tracking-wide text-navy-500 uppercase backdrop-blur-sm">
                      <th className="sticky left-0 z-30 bg-navy-50/95 px-5 py-3 text-left backdrop-blur-sm">
                        Élève
                      </th>
                      {dates.map((date, index) => (
                        <th key={date} className="px-3 py-3 text-center align-bottom">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-navy-700">Séance {index + 1}</span>
                            <span className="text-[10px] font-normal tracking-normal text-navy-400 normal-case">
                              {formatShortDate(date)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSession(date)}
                              className="rounded-full p-1 text-navy-300 transition hover:bg-red-50 hover:text-red-600"
                              aria-label={`Supprimer la séance du ${formatShortDate(date)}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </th>
                      ))}
                      <th className="px-3 py-3 text-center">Présents</th>
                      <th className="px-3 py-3 text-center">Absents</th>
                      <th className="px-3 py-3 text-center">Retards</th>
                      <th className="px-3 py-3 text-center">Taux</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {groupStudents.map((student) => {
                      const totals = studentTotals.get(student.id)
                      return (
                        <tr key={student.id} className="transition hover:bg-accent-50/40">
                          <td className="sticky left-0 z-10 bg-white/95 px-5 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-100 to-navy-200 text-xs font-semibold text-navy-700">
                                {initials(student.fullName)}
                              </span>
                              <span className="font-medium whitespace-nowrap text-navy-800">
                                {student.fullName}
                              </span>
                            </div>
                          </td>
                          {dates.map((date) => {
                            const status = statusAt(date, student.id)
                            return (
                              <td key={date} className="px-3 py-2 text-center">
                                <select
                                  value={status}
                                  onChange={(event) =>
                                    handleCellChange(date, student.id, event.target.value)
                                  }
                                  aria-label={`Statut de ${student.fullName} — séance du ${formatShortDate(date)}`}
                                  className={cn(
                                    'cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium transition focus:ring-4 focus:ring-accent-500/15 focus:outline-none',
                                    STATUS_SELECT_CLASSES[status],
                                  )}
                                >
                                  {ATTENDANCE_STATUSES.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            )
                          })}
                          <td className="px-3 py-3 text-center font-medium text-emerald-700">
                            {totals.present}
                          </td>
                          <td className="px-3 py-3 text-center font-medium text-red-600">
                            {totals.absent}
                          </td>
                          <td className="px-3 py-3 text-center font-medium text-amber-600">
                            {totals.late}
                          </td>
                          <td className="px-3 py-3 text-center font-semibold text-navy-800">
                            {totals.rate} %
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
