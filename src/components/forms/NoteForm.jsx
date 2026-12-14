import { useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { NOTE_CATEGORIES } from '@/lib/constants'
import { todayISO } from '@/lib/utils'

export default function NoteForm({ id, initialValue, groups, onSubmit }) {
  const [values, setValues] = useState({
    groupId: initialValue?.groupId ?? '',
    date: initialValue?.date ?? todayISO(),
    category: initialValue?.category ?? NOTE_CATEGORIES[0],
    description: initialValue?.description ?? '',
  })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.groupId) nextErrors.groupId = 'Sélectionnez un groupe.'
    if (!values.date) nextErrors.date = 'La date est obligatoire.'
    if (!values.category) nextErrors.category = 'Sélectionnez une catégorie.'
    if (!values.description.trim()) nextErrors.description = 'La description est obligatoire.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      groupId: values.groupId,
      date: values.date,
      category: values.category,
      description: values.description.trim(),
    })
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Groupe" htmlFor="note-group" required error={errors.groupId}>
          <Select
            id="note-group"
            value={values.groupId}
            onChange={update('groupId')}
            invalid={Boolean(errors.groupId)}
          >
            <option value="">Sélectionner un groupe</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Date" htmlFor="note-date" required error={errors.date}>
          <Input
            id="note-date"
            type="date"
            value={values.date}
            onChange={update('date')}
            invalid={Boolean(errors.date)}
          />
        </Field>
      </div>

      <Field label="Catégorie" htmlFor="note-category" required error={errors.category}>
        <Select
          id="note-category"
          value={values.category}
          onChange={update('category')}
          invalid={Boolean(errors.category)}
        >
          {NOTE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Description" htmlFor="note-description" required error={errors.description}>
        <Textarea
          id="note-description"
          rows={4}
          value={values.description}
          onChange={update('description')}
          placeholder="Détail de l’observation pédagogique…"
          invalid={Boolean(errors.description)}
          autoFocus
        />
      </Field>
    </form>
  )
}
