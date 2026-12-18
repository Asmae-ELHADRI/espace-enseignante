import { useMemo, useState } from 'react'
import {
  ChevronDown,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { Card } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import StudentForm from '@/components/forms/StudentForm'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { initials } from '@/lib/utils'

export default function Students() {
  const { groups, students, groupNameById, addStudent, updateStudent, deleteStudent } = useData()
  const toast = useToast()
  const confirm = useConfirm()

  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase()
    return [...students]
      .filter((student) => (groupFilter ? student.groupId === groupFilter : true))
      .filter((student) => (query ? student.fullName.toLowerCase().includes(query) : true))
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'fr'))
  }, [students, search, groupFilter])

  const hasFilters = Boolean(search.trim() || groupFilter)

  const openCreate = () => {
    setEditingStudent(null)
    setFormOpen(true)
  }

  const openEdit = (student) => {
    setEditingStudent(student)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingStudent(null)
  }

  const handleSubmit = (values) => {
    if (editingStudent) {
      updateStudent(editingStudent.id, values)
      toast.success('Élève mis à jour.')
    } else {
      addStudent(values)
      toast.success('Élève ajouté avec succès.')
    }
    closeForm()
  }

  const handleDelete = async (student) => {
    const accepted = await confirm({
      title: 'Supprimer l’élève',
      message: `« ${student.fullName} » sera définitivement supprimé, y compris des feuilles de présences enregistrées.`,
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteStudent(student.id)
    toast.success('Élève supprimé.')
  }

  const resetFilters = () => {
    setSearch('')
    setGroupFilter('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Étudiants"
        description="Gérez la liste des élèves et leur rattachement aux groupes."
      >
        <Button icon={Plus} onClick={openCreate}>
          Nouvel élève
        </Button>
      </PageHeader>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-300"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un élève par nom…"
              aria-label="Rechercher un élève"
              className="w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-10 text-sm text-navy-800 transition placeholder:text-navy-300 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/15 focus:outline-none"
            />
          </div>
          <div className="relative sm:w-64">
            <select
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
              aria-label="Filtrer par groupe"
              className="w-full appearance-none rounded-xl border border-line bg-white py-2.5 pr-10 pl-3.5 text-sm text-navy-700 transition focus:border-accent-500 focus:ring-4 focus:ring-accent-500/15 focus:outline-none"
            >
              <option value="">Tous les groupes</option>
              {sortedGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-navy-400"
              aria-hidden="true"
            />
          </div>
          {hasFilters ? (
            <Button variant="ghost" size="sm" icon={X} onClick={resetFilters}>
              Réinitialiser
            </Button>
          ) : null}
        </div>
      </Card>

      {students.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="Aucun élève enregistré"
          description="Ajoutez les élèves de vos ateliers pour gérer les présences."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Ajouter un élève
            </Button>
          }
        />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Aucun résultat"
          description="Aucun élève ne correspond à votre recherche. Modifiez les filtres ou réinitialisez-les."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="text-sm text-navy-400">
              {filteredStudents.length} élève{filteredStudents.length > 1 ? 's' : ''} affiché
              {filteredStudents.length > 1 ? 's' : ''}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-navy-50/70 text-left text-[11px] font-semibold tracking-wide text-navy-400 uppercase">
                  <th className="px-5 py-3">Élève</th>
                  <th className="px-5 py-3">Groupe</th>
                  <th className="px-5 py-3">Degré scolaire</th>
                  <th className="px-5 py-3">Contact / remarques</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="transition hover:bg-navy-50/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-100 to-navy-200 text-xs font-semibold text-navy-700">
                          {initials(student.fullName)}
                        </span>
                        <span className="font-medium text-navy-800">{student.fullName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {student.groupId && groupNameById.get(student.groupId) ? (
                        <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                          <GraduationCap className="h-3 w-3" aria-hidden="true" />
                          {groupNameById.get(student.groupId)}
                        </Badge>
                      ) : (
                        <span className="text-navy-300">Aucun groupe</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {student.schoolLevel ? (
                        <span className="text-navy-600">{student.schoolLevel}</span>
                      ) : (
                        <span className="text-navy-300">—</span>
                      )}
                    </td>
                    <td className="max-w-xs px-5 py-3">
                      <span className="block truncate text-navy-500">{student.contact || '—'}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Pencil}
                          onClick={() => openEdit(student)}
                          aria-label={`Modifier ${student.fullName}`}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDelete(student)}
                          className="text-red-600 hover:bg-red-50"
                          aria-label={`Supprimer ${student.fullName}`}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingStudent ? 'Modifier l’élève' : 'Nouvel élève'}
        description="Les champs marqués d’un astérisque sont obligatoires."
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button type="submit" form="student-form">
              {editingStudent ? 'Enregistrer les modifications' : 'Ajouter l’élève'}
            </Button>
          </>
        }
      >
        {formOpen ? (
          <StudentForm
            key={editingStudent?.id ?? 'new'}
            id="student-form"
            initialValue={editingStudent ?? undefined}
            groups={sortedGroups}
            onSubmit={handleSubmit}
          />
        ) : null}
      </Modal>
    </div>
  )
}
