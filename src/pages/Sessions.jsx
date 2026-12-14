import { useMemo, useState } from 'react'
import { CalendarDays, Clock, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { Card } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import SessionForm from '@/components/forms/SessionForm'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { formatDate, formatDuration } from '@/lib/utils'

function dateParts(value) {
  if (!value) return { day: '--', month: '---' }
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return { day: '--', month: '---' }
  const date = new Date(year, month - 1, day)
  return {
    day: String(day).padStart(2, '0'),
    month: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
  }
}

export default function Sessions() {
  const { groups, sessions, groupNameById, addSession, updateSession, deleteSession } = useData()
  const toast = useToast()
  const confirm = useConfirm()

  const [groupFilter, setGroupFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingSession, setEditingSession] = useState(null)

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const visibleSessions = useMemo(
    () =>
      [...sessions]
        .filter((session) => (groupFilter ? session.groupId === groupFilter : true))
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [sessions, groupFilter],
  )

  const openCreate = () => {
    setEditingSession(null)
    setFormOpen(true)
  }

  const openEdit = (session) => {
    setEditingSession(session)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingSession(null)
  }

  const handleSubmit = (values) => {
    if (editingSession) {
      updateSession(editingSession.id, values)
      toast.success('Séance mise à jour.')
    } else {
      addSession(values)
      toast.success('Séance enregistrée avec succès.')
    }
    closeForm()
  }

  const handleDelete = async (session) => {
    const accepted = await confirm({
      title: 'Supprimer la séance',
      message: `La séance « ${session.title} » du ${formatDate(session.date)} sera définitivement supprimée.`,
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteSession(session.id)
    toast.success('Séance supprimée.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Séances"
        description="Consignez le déroulé de vos séances et retrouvez-les dans l’ordre chronologique."
      >
        <Button icon={Plus} onClick={openCreate} disabled={groups.length === 0}>
          Nouvelle séance
        </Button>
      </PageHeader>

      {groups.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun groupe disponible"
          description="Créez d’abord un groupe depuis la page « Groupes » pour pouvoir enregistrer des séances."
        />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Aucune séance enregistrée"
          description="Enregistrez votre première séance pour conserver une trace de son contenu et des activités réalisées."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Créer une séance
            </Button>
          }
        />
      ) : (
        <>
          <Card className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-navy-400">
                {visibleSessions.length} séance{visibleSessions.length > 1 ? 's' : ''} affichée
                {visibleSessions.length > 1 ? 's' : ''}
              </p>
              <select
                value={groupFilter}
                onChange={(event) => setGroupFilter(event.target.value)}
                aria-label="Filtrer les séances par groupe"
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy-700 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none sm:w-64"
              >
                <option value="">Tous les groupes</option>
                {sortedGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {visibleSessions.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Aucune séance pour ce groupe"
              description="Aucune séance n’a encore été enregistrée pour le groupe sélectionné."
            />
          ) : (
            <div className="space-y-3">
              {visibleSessions.map((session) => {
                const { day, month } = dateParts(session.date)
                const groupName = groupNameById.get(session.groupId)
                return (
                  <Card key={session.id} className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                          <span className="text-lg leading-none font-semibold">{day}</span>
                          <span className="text-[10px] font-medium uppercase">{month}</span>
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold text-navy-800">
                            {session.title}
                          </h2>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            {groupName ? (
                              <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                                {groupName}
                              </Badge>
                            ) : (
                              <Badge className="border-amber-200 bg-amber-50 text-amber-700">
                                Groupe supprimé
                              </Badge>
                            )}
                            <Badge>
                              <CalendarDays className="h-3 w-3" aria-hidden="true" />
                              {formatDate(session.date)}
                            </Badge>
                            {session.duration ? (
                              <Badge>
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {formatDuration(session.duration)}
                              </Badge>
                            ) : null}
                          </div>
                          {session.content ? (
                            <p className="mt-3 text-sm whitespace-pre-line text-navy-500">
                              {session.content}
                            </p>
                          ) : null}
                          {session.activities ? (
                            <p className="mt-2 text-sm text-navy-400">
                              <span className="font-medium text-navy-500">Activités réalisées : </span>
                              {session.activities}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Pencil}
                          onClick={() => openEdit(session)}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDelete(session)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingSession ? 'Modifier la séance' : 'Nouvelle séance'}
        description="Les champs marqués d’un astérisque sont obligatoires."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button type="submit" form="session-form">
              {editingSession ? 'Enregistrer les modifications' : 'Enregistrer la séance'}
            </Button>
          </>
        }
      >
        {formOpen ? (
          <SessionForm
            key={editingSession?.id ?? 'new'}
            id="session-form"
            initialValue={editingSession ?? undefined}
            groups={sortedGroups}
            onSubmit={handleSubmit}
          />
        ) : null}
      </Modal>
    </div>
  )
}
