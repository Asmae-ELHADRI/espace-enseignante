import { useMemo, useState } from 'react'
import { FolderOpen, NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { Card } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import NoteForm from '@/components/forms/NoteForm'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { NOTE_CATEGORIES, NOTE_CATEGORY_CLASSES } from '@/lib/constants'
import { formatDate } from '@/lib/utils'

export default function PedagogicalTracking() {
  const { groups, notes, groupNameById, addNote, updateNote, deleteNote } = useData()
  const toast = useToast()
  const confirm = useConfirm()

  const [groupFilter, setGroupFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const groupedNotes = useMemo(() => {
    const filtered = [...notes]
      .filter((note) => (groupFilter ? note.groupId === groupFilter : true))
      .filter((note) => (categoryFilter ? note.category === categoryFilter : true))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

    const map = new Map()
    filtered.forEach((note) => {
      const key = note.date || 'sans-date'
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(note)
    })
    return [...map.entries()]
  }, [notes, groupFilter, categoryFilter])

  const hasFilters = Boolean(groupFilter || categoryFilter)

  const openCreate = () => {
    setEditingNote(null)
    setFormOpen(true)
  }

  const openEdit = (note) => {
    setEditingNote(note)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingNote(null)
  }

  const handleSubmit = (values) => {
    if (editingNote) {
      updateNote(editingNote.id, values)
      toast.success('Note mise à jour.')
    } else {
      addNote(values)
      toast.success('Note pédagogique enregistrée.')
    }
    closeForm()
  }

  const handleDelete = async (note) => {
    const accepted = await confirm({
      title: 'Supprimer la note',
      message: 'Cette note pédagogique sera définitivement supprimée.',
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteNote(note.id)
    toast.success('Note supprimée.')
  }

  const resetFilters = () => {
    setGroupFilter('')
    setCategoryFilter('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suivi pédagogique"
        description="Notez vos observations, progressions et points à revoir pour chaque groupe."
      >
        <Button icon={Plus} onClick={openCreate} disabled={groups.length === 0}>
          Nouvelle note
        </Button>
      </PageHeader>

      {groups.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun groupe disponible"
          description="Créez d’abord un groupe depuis la page « Groupes » pour pouvoir ajouter des notes pédagogiques."
        />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="Aucune note enregistrée"
          description="Ajoutez votre première note pour suivre la progression et les points à revoir de vos groupes."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Ajouter une note
            </Button>
          }
        />
      ) : (
        <>
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
              <select
                value={groupFilter}
                onChange={(event) => setGroupFilter(event.target.value)}
                aria-label="Filtrer par groupe"
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy-700 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none"
              >
                <option value="">Tous les groupes</option>
                {sortedGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filtrer par catégorie"
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy-700 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none"
              >
                <option value="">Toutes les catégories</option>
                {NOTE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {hasFilters ? (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Réinitialiser
                </Button>
              ) : (
                <span className="hidden sm:block" />
              )}
            </div>
          </Card>

          {groupedNotes.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title="Aucune note ne correspond aux filtres"
              description="Modifiez les filtres sélectionnés ou réinitialisez-les pour afficher toutes les notes."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <div className="space-y-6">
              {groupedNotes.map(([date, dateNotes]) => (
                <div key={date} className="space-y-3">
                  <h2 className="text-sm font-semibold text-navy-500">
                    {date === 'sans-date' ? 'Sans date' : formatDate(date)}
                  </h2>
                  <div className="space-y-3">
                    {dateNotes.map((note) => {
                      const groupName = groupNameById.get(note.groupId)
                      return (
                        <Card key={note.id} className="p-5">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  className={
                                    NOTE_CATEGORY_CLASSES[note.category] ??
                                    'border-line bg-navy-50 text-navy-600'
                                  }
                                >
                                  {note.category}
                                </Badge>
                                {groupName ? (
                                  <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                                    {groupName}
                                  </Badge>
                                ) : (
                                  <Badge className="border-amber-200 bg-amber-50 text-amber-700">
                                    Groupe supprimé
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm whitespace-pre-line text-navy-600">
                                {note.description}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={Pencil}
                                onClick={() => openEdit(note)}
                              >
                                Modifier
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                icon={Trash2}
                                onClick={() => handleDelete(note)}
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
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingNote ? 'Modifier la note' : 'Nouvelle note pédagogique'}
        description="Les champs marqués d’un astérisque sont obligatoires."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button type="submit" form="note-form">
              {editingNote ? 'Enregistrer les modifications' : 'Enregistrer la note'}
            </Button>
          </>
        }
      >
        {formOpen ? (
          <NoteForm
            key={editingNote?.id ?? 'new'}
            id="note-form"
            initialValue={editingNote ?? undefined}
            groups={sortedGroups}
            onSubmit={handleSubmit}
          />
        ) : null}
      </Modal>
    </div>
  )
}
