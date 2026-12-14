import { useState } from 'react'
import { GROUP_LEVELS } from '@/lib/constants'
import { Field, Input, Select, Textarea } from '@/components/Field'

export default function GroupForm({ id, initialValue, onSubmit }) {
  const [values, setValues] = useState({
    name: initialValue?.name ?? '',
    level: initialValue?.level ?? '',
    schedule: initialValue?.schedule ?? '',
    description: initialValue?.description ?? '',
  })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.name.trim()) nextErrors.name = 'Le nom du groupe est obligatoire.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      name: values.name.trim(),
      level: values.level.trim(),
      schedule: values.schedule.trim(),
      description: values.description.trim(),
    })
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Nom du groupe" htmlFor="group-name" required error={errors.name}>
        <Input
          id="group-name"
          value={values.name}
          onChange={update('name')}
          placeholder="Ex. : Initiation à l’informatique"
          invalid={Boolean(errors.name)}
          autoFocus
        />
      </Field>

      <Field label="Niveau" htmlFor="group-level">
        <Select id="group-level" value={values.level} onChange={update('level')}>
          <option value="">Non précisé</option>
          {GROUP_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Horaire"
        htmlFor="group-schedule"
        hint="Indiquez les jours et heures de cours."
      >
        <Input
          id="group-schedule"
          value={values.schedule}
          onChange={update('schedule')}
          placeholder="Ex. : Lundi et mercredi, 16h00 – 17h30"
        />
      </Field>

      <Field label="Description" htmlFor="group-description">
        <Textarea
          id="group-description"
          value={values.description}
          onChange={update('description')}
          placeholder="Objectifs, matériel nécessaire, remarques…"
        />
      </Field>
    </form>
  )
}
