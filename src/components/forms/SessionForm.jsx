import { useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { todayISO } from '@/lib/utils'

export default function SessionForm({ id, initialValue, groups, onSubmit }) {
  const [values, setValues] = useState({
    groupId: initialValue?.groupId ?? '',
    date: initialValue?.date ?? todayISO(),
    title: initialValue?.title ?? '',
    duration: initialValue?.duration ? String(initialValue.duration) : '',
    content: initialValue?.content ?? '',
    activities: initialValue?.activities ?? '',
  })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.groupId) nextErrors.groupId = 'Sélectionnez un groupe.'
    if (!values.date) nextErrors.date = 'La date est obligatoire.'
    if (!values.title.trim()) nextErrors.title = 'Le titre de la séance est obligatoire.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      groupId: values.groupId,
      date: values.date,
      title: values.title.trim(),
      duration: values.duration,
      content: values.content.trim(),
      activities: values.activities.trim(),
    })
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Groupe" htmlFor="session-group" required error={errors.groupId}>
          <Select
            id="session-group"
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

        <Field label="Date" htmlFor="session-date" required error={errors.date}>
          <Input
            id="session-date"
            type="date"
            value={values.date}
            onChange={update('date')}
            invalid={Boolean(errors.date)}
          />
        </Field>
      </div>

      <Field label="Titre de la séance" htmlFor="session-title" required error={errors.title}>
        <Input
          id="session-title"
          value={values.title}
          onChange={update('title')}
          placeholder="Ex. : Découverte du clavier et de la souris"
          invalid={Boolean(errors.title)}
        />
      </Field>

      <Field
        label="Durée (en minutes)"
        htmlFor="session-duration"
        hint="Laissez vide si la durée n’est pas définie."
      >
        <Input
          id="session-duration"
          type="number"
          min="0"
          step="5"
          value={values.duration}
          onChange={update('duration')}
          placeholder="Ex. : 90"
        />
      </Field>

      <Field label="Contenu du cours" htmlFor="session-content">
        <Textarea
          id="session-content"
          rows={4}
          value={values.content}
          onChange={update('content')}
          placeholder="Notions abordées, déroulement de la séance…"
        />
      </Field>

      <Field label="Activités réalisées" htmlFor="session-activities">
        <Textarea
          id="session-activities"
          value={values.activities}
          onChange={update('activities')}
          placeholder="Exercices, ateliers, projets…"
        />
      </Field>
    </form>
  )
}
