import { useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/Field'
import { SCHOOL_LEVELS } from '@/lib/constants'

export default function StudentForm({ id, initialValue, groups, onSubmit }) {
  const [values, setValues] = useState({
    fullName: initialValue?.fullName ?? '',
    groupId: initialValue?.groupId ?? '',
    schoolLevel: initialValue?.schoolLevel ?? '',
    contact: initialValue?.contact ?? '',
  })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) =>
    setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.fullName.trim()) nextErrors.fullName = 'Le nom complet est obligatoire.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      fullName: values.fullName.trim(),
      groupId: values.groupId,
      schoolLevel: values.schoolLevel,
      contact: values.contact.trim(),
    })
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Nom complet" htmlFor="student-name" required error={errors.fullName}>
        <Input
          id="student-name"
          value={values.fullName}
          onChange={update('fullName')}
          placeholder="Ex. : Salma Bennani"
          invalid={Boolean(errors.fullName)}
          autoFocus
        />
      </Field>

      <Field label="Groupe" htmlFor="student-group">
        <Select id="student-group" value={values.groupId} onChange={update('groupId')}>
          <option value="">Aucun groupe</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Degré scolaire" htmlFor="student-level">
        <Select id="student-level" value={values.schoolLevel} onChange={update('schoolLevel')}>
          <option value="">Non précisé</option>
          {SCHOOL_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Contact ou remarques"
        htmlFor="student-contact"
        hint="Téléphone du parent, adresse, informations utiles…"
      >
        <Textarea
          id="student-contact"
          value={values.contact}
          onChange={update('contact')}
          placeholder="Facultatif"
        />
      </Field>
    </form>
  )
}
