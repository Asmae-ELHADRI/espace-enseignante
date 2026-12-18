import { useMemo, useState } from 'react'
import {
  CalendarClock,
  FolderKanban,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { Card } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import GroupForm from '@/components/forms/GroupForm'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { initials } from '@/lib/utils'

export default function Groups() {
  const { groups, students, studentCountByGroup, addGroup, updateGroup, deleteGroup } = useData()
  const toast = useToast()
  const confirm = useConfirm()

  const [formOpen, setFormOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const [studentsOfGroup, setStudentsOfGroup] = useState(null)

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const openCreate = () => {
    setEditingGroup(null)
    setFormOpen(true)
  }

  const openEdit = (group) => {
    setEditingGroup(group)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingGroup(null)
  }

  const handleSubmit = (values) => {
    if (editingGroup) {
      updateGroup(editingGroup.id, values)
      toast.success('Groupe mis à jour.')
    } else {
      addGroup(values)
      toast.success('Groupe créé avec succès.')
    }
    closeForm()
  }

  const handleDelete = async (group) => {
    const accepted = await confirm({
      title: 'Supprimer le groupe',
      message: `Le groupe « ${group.name} » sera définitivement supprimé. Ses feuilles de présence seront également supprimées. Les élèves rattachés seront conservés mais retirés du groupe.`,
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteGroup(group.id)
    toast.success('Groupe supprimé.')
  }

  const groupStudents = studentsOfGroup
    ? students.filter((student) => student.groupId === studentsOfGroup.id)
    : []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Groupes"
        description="Organisez vos ateliers par groupe et consultez les élèves rattachés."
      >
        <Button icon={Plus} onClick={openCreate}>
          Nouveau groupe
        </Button>
      </PageHeader>

      {groups.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Aucun groupe enregistré"
          description="Créez votre premier groupe pour commencer à gérer vos élèves et leurs présences."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Créer un groupe
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm text-navy-400">
            <Badge className="border-accent-200 bg-accent-50 text-accent-700">
              {groups.length} {groups.length > 1 ? 'groupes' : 'groupe'}
            </Badge>
            <span>enregistré{groups.length > 1 ? 's' : ''}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sortedGroups.map((group) => {
              const count = studentCountByGroup.get(group.id) ?? 0
              return (
                <Card
                  key={group.id}
                  className="group flex flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xs font-semibold text-white shadow-glow">
                        {initials(group.name)}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold tracking-tight text-navy-800">
                          {group.name}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {group.level ? (
                            <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                              {group.level}
                            </Badge>
                          ) : null}
                          <Badge>
                            <Users className="h-3 w-3" aria-hidden="true" />
                            {count} élève{count > 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-500 transition group-hover:bg-accent-50 group-hover:text-accent-600">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {group.schedule ? (
                    <p className="mt-4 flex items-start gap-2 text-sm text-navy-500">
                      <CalendarClock
                        className="mt-0.5 h-4 w-4 shrink-0 text-navy-300"
                        aria-hidden="true"
                      />
                      {group.schedule}
                    </p>
                  ) : null}

                  {group.description ? (
                    <p className="mt-3 line-clamp-3 text-sm text-navy-400">{group.description}</p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
                    <Button
                      variant="subtle"
                      size="sm"
                      icon={Users}
                      onClick={() => setStudentsOfGroup(group)}
                    >
                      Voir les élèves
                    </Button>
                    <Button variant="ghost" size="sm" icon={Pencil} onClick={() => openEdit(group)}>
                      Modifier
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() => handleDelete(group)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      Supprimer
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingGroup ? 'Modifier le groupe' : 'Nouveau groupe'}
        description="Les champs marqués d’un astérisque sont obligatoires."
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button type="submit" form="group-form">
              {editingGroup ? 'Enregistrer les modifications' : 'Créer le groupe'}
            </Button>
          </>
        }
      >
        {formOpen ? (
          <GroupForm
            key={editingGroup?.id ?? 'new'}
            id="group-form"
            initialValue={editingGroup ?? undefined}
            onSubmit={handleSubmit}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(studentsOfGroup)}
        onClose={() => setStudentsOfGroup(null)}
        title={studentsOfGroup ? `Élèves — ${studentsOfGroup.name}` : ''}
        description={`${groupStudents.length} élève${groupStudents.length > 1 ? 's' : ''} rattaché${groupStudents.length > 1 ? 's' : ''} à ce groupe.`}
        size="lg"
      >
        {groupStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucun élève dans ce groupe"
            description="Ajoutez des élèves depuis la page « Étudiants » et rattachez-les à ce groupe."
          />
        ) : (
          <ul className="divide-y divide-line">
            {groupStudents.map((student) => (
              <li key={student.id} className="flex items-center gap-3 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-xs font-semibold text-navy-600">
                  {initials(student.fullName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy-800">{student.fullName}</p>
                  {student.contact ? (
                    <p className="truncate text-xs text-navy-400">{student.contact}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  )
}
