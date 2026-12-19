import { useMemo, useState } from 'react'
import {
  CalendarPlus,
  CheckCheck,
  ChevronDown,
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
import { cn, formatDate, formatShortDate, initials, todayISO } from '@/lib/utils'
import { exportGroupAttendanceCSV } from '@/services/exportService'

const STATUS_SELECT_CLASSES = {
  present: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70',
  absent: 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100/70',
  late: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100/70',
}

const TOGGLE_LABELS = {
  present: 'Présent',
  absent: 'Absent',
  late: 'Retard',
}

const TOGGLE_ACTIVE_CLASSES = {
  present: 'bg-emerald-600 text-white shadow-sm',
  absent: 'bg-red-600 text-white shadow-sm',
  late: 'bg-amber-500 text-white shadow-sm',
}

const HISTORY_LIMITS = [
  { value: 6, label: '6 dernières' },
  { value: 12, label: '12 dernières' },
  { value: 24, label: '24 dernières' },
  { value: 0, label: 'Toutes' },
]

function StatusToggle({ value, onChange, studentName }) {
  return (
    <div
      role="group"
      aria-label={`Statut de ${studentName}`}
      className="inline-flex shrink-0 rounded-xl border border-line bg-navy-50/70 p-0.5"
    >
      {ATTENDANCE_STATUSES.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              'rounded-[10px] px-3 py-1.5 text-xs font-medium transition',
              active
                ? TOGGLE_ACTIVE_CLASSES[option.value]
                : 'text-navy-500 hover:bg-white hover:text-navy-700',
            )}
          >
            {TOGGLE_LABELS[option.value]}
          </button>
        )
      })}
    </div>
  )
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
  const [historyLimit, setHistoryLimit] = useState(6)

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

  const sessionNumberByDate = useMemo(() => {
    const map = new Map()
    dates.forEach((date, index) => map.set(date, index + 1))
    return map
  }, [dates])

  const currentDate = dates.length > 0 ? dates[dates.length - 1] : null
  const historyDates = useMemo(() => dates.slice(0, -1), [dates])
  const visibleHistoryDates = useMemo(
    () => (historyLimit === 0 ? historyDates : historyDates.slice(-historyLimit)),
    [historyDates, historyLimit],
  )

  const statusAt = (date, studentId) => {
    const record = entryByDate.get(date)?.records.find((item) => item.studentId === studentId)
    return record?.status ?? 'present'
  }

  const currentSession = useMemo(() => {
    if (!currentDate) return null
    const entry = entryByDate.get(currentDate)
    const counts = { present: 0, absent: 0, late: 0 }
    groupStudents.forEach((student) => {
      const record = entry?.records.find((item) => item.studentId === student.id)
      const status = record?.status ?? 'present'
      if (counts[status] !== undefined) counts[status] += 1
    })
    const total = counts.present + counts.absent + counts.late
    return {
      ...counts,
      total,
      rate: total > 0 ? Math.round(((counts.present + counts.late) / total) * 100) : 0,
    }
  }, [currentDate, entryByDate, groupStudents])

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

  const buildRecords = (date, overrides) => {
    const entry = entryByDate.get(date)
    const known = new Set(groupStudents.map((student) => student.id))
    const kept = entry ? entry.records.filter((record) => !known.has(record.studentId)) : []
    return [
      ...groupStudents.map((student) => ({
        studentId: student.id,
        status: overrides?.has(student.id) ? overrides.get(student.id) : statusAt(date, student.id),
      })),
      ...kept,
    ]
  }

  const handleCellChange = (date, studentId, status) => {
    saveAttendance(selectedGroupId, date, buildRecords(date, new Map([[studentId, status]])))
  }

  const handleMarkAllPresent = () => {
    if (!currentDate) return
    const overrides = new Map(groupStudents.map((student) => [student.id, 'present']))
    saveAttendance(selectedGroupId, currentDate, buildRecords(currentDate, overrides))
    toast.success('Tous les élèves sont marqués présents.')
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
        description="Faites l’appel de la séance en cours en un clic, et consultez l’historique des séances précédentes."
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
              description="Choisissez une date ci-dessus puis cliquez sur « Ajouter la séance » pour créer la première séance."
            />
          ) : (
            <>
              <Card className="overflow-hidden">
                <div className="brand-gradient relative overflow-hidden px-5 py-5 text-white">
                  <div
                    className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"
                    aria-hidden="true"
                  />
                  <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-accent-100 uppercase">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                        </span>
                        Séance en cours
                      </p>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight">
                        {formatDate(currentDate)}
                      </h2>
                      <p className="mt-0.5 text-sm text-accent-100">
                        Séance {sessionNumberByDate.get(currentDate)} · {groupStudents.length}{' '}
                        élève{groupStudents.length > 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/10 px-4 py-2 ring-1 ring-white/15">
                      <p className="text-[11px] tracking-wide text-accent-100 uppercase">
                        Taux de présence
                      </p>
                      <p className="text-2xl font-semibold tabular-nums">{currentSession.rate} %</p>
                    </div>
                  </div>

                  <div className="relative mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{ width: `${currentSession.rate}%` }}
                    />
                  </div>

                  <div className="relative mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                      {currentSession.present} présent{currentSession.present > 1 ? 's' : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-300" />
                      {currentSession.absent} absent{currentSession.absent > 1 ? 's' : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                      {currentSession.late} retard{currentSession.late > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
                  <p className="text-sm font-medium text-navy-700">Faire l’appel</p>
                  <Button size="sm" variant="secondary" icon={CheckCheck} onClick={handleMarkAllPresent}>
                    Tout présent
                  </Button>
                </div>

                <ul className="divide-y divide-line">
                  {groupStudents.map((student) => (
                    <li
                      key={student.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition hover:bg-accent-50/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-100 to-navy-200 text-xs font-semibold text-navy-700">
                          {initials(student.fullName)}
                        </span>
                        <span className="truncate font-medium text-navy-800">
                          {student.fullName}
                        </span>
                      </div>
                      <StatusToggle
                        value={statusAt(currentDate, student.id)}
                        onChange={(status) => handleCellChange(currentDate, student.id, status)}
                        studentName={student.fullName}
                      />
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader
                  icon={ClipboardCheck}
                  title="Historique des séances"
                  description={
                    historyDates.length === 0
                      ? 'Les séances passées apparaîtront ici.'
                      : `${historyDates.length} séance${historyDates.length > 1 ? 's' : ''} précédente${historyDates.length > 1 ? 's' : ''} — modifiez un statut directement dans la liste.`
                  }
                  actions={
                    historyDates.length > 0 ? (
                      <div className="relative">
                        <select
                          value={historyLimit}
                          onChange={(event) => setHistoryLimit(Number(event.target.value))}
                          aria-label="Nombre de séances affichées dans l’historique"
                          className="appearance-none rounded-xl border border-line bg-white py-2 pr-9 pl-3 text-xs font-medium text-navy-700 transition focus:border-accent-500 focus:ring-4 focus:ring-accent-500/15 focus:outline-none"
                        >
                          {HISTORY_LIMITS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-navy-400"
                          aria-hidden="true"
                        />
                      </div>
                    ) : null
                  }
                />

                {historyDates.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-navy-400">
                    C’est la première séance de ce groupe. L’historique s’affichera ici dès la
                    prochaine séance.
                  </div>
                ) : (
                  <div className="max-h-[70vh] overflow-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead className="sticky top-0 z-20">
                        <tr className="border-b border-line bg-navy-50/90 text-xs font-semibold tracking-wide text-navy-500 uppercase backdrop-blur-sm">
                          <th className="sticky left-0 z-30 bg-navy-50/95 px-5 py-3 text-left backdrop-blur-sm">
                            Élève
                          </th>
                          {visibleHistoryDates.map((date) => (
                            <th key={date} className="px-3 py-3 text-center align-bottom">
                              <div className="flex flex-col items-center gap-1">
                                <span className="text-navy-700">
                                  Séance {sessionNumberByDate.get(date)}
                                </span>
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
                              {visibleHistoryDates.map((date) => {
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
                )}
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}
