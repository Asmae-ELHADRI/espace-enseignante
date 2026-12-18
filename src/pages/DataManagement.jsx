import { useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseBackup,
  Download,
  HardDrive,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import Button from '@/components/Button'
import { Card, CardHeader } from '@/components/Card'
import PageHeader from '@/components/PageHeader'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { getBackupStatus } from '@/lib/backup'
import { cn, formatDateTime } from '@/lib/utils'
import { exportBackupToFile, readJSONFile } from '@/services/exportService'
import { validateBackup } from '@/services/storage'

export default function DataManagement() {
  const { groups, students, attendance, meta, replaceAll, resetAll, markBackupDone } = useData()
  const toast = useToast()
  const confirm = useConfirm()
  const fileInputRef = useRef(null)
  const [importErrors, setImportErrors] = useState([])

  const backup = getBackupStatus(meta.lastBackupAt)

  const summaryItems = [
    { label: 'Groupes', value: groups.length },
    { label: 'Élèves', value: students.length },
    { label: 'Feuilles de présence', value: attendance.length },
  ]

  const handleExport = () => {
    exportBackupToFile({ groups, students, attendance })
    markBackupDone()
    toast.success('Sauvegarde exportée au format JSON.')
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    let payload
    try {
      payload = await readJSONFile(file)
    } catch (error) {
      setImportErrors([error.message])
      toast.error('Impossible de lire le fichier de sauvegarde.')
      return
    }

    const result = validateBackup(payload)
    if (!result.valid) {
      setImportErrors(result.errors)
      toast.error('Sauvegarde invalide : aucune donnée n’a été modifiée.')
      return
    }

    setImportErrors([])
    const imported = result.data
    const detail = `Groupes : ${imported.groups.length}, Élèves : ${imported.students.length}, Feuilles de présence : ${imported.attendance.length}.`

    const accepted = await confirm({
      title: 'Remplacer les données actuelles',
      message: `L’import va remplacer TOUTES vos données actuelles par celles de la sauvegarde (${detail}) Cette action est irréversible.`,
      confirmLabel: 'Importer et remplacer',
    })
    if (!accepted) {
      toast.info('Import annulé. Vos données actuelles sont intactes.')
      return
    }

    replaceAll(imported)
    toast.success('Sauvegarde importée avec succès.')
  }

  const handleReset = async () => {
    const accepted = await confirm({
      title: 'Effacer toutes les données',
      message:
        'Toutes les données (groupes, élèves et présences) seront définitivement supprimées de cet appareil. Exportez une sauvegarde avant de continuer si nécessaire.',
      confirmLabel: 'Tout effacer',
    })
    if (!accepted) return
    resetAll()
    setImportErrors([])
    toast.success('Toutes les données ont été effacées.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des données"
        description="Exportez, importez et sécurisez vos données enregistrées localement."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1',
                backup.needed
                  ? 'bg-amber-50 text-amber-600 ring-amber-100'
                  : 'bg-emerald-50 text-emerald-600 ring-emerald-100',
              )}
            >
              {backup.needed ? (
                <AlertTriangle className="h-[22px] w-[22px]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-[22px] w-[22px]" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight text-navy-800">
                État de la sauvegarde
              </p>
              <p className="mt-1 text-sm text-navy-500">{backup.message}</p>
              <p className="mt-1 text-xs text-navy-400">
                Dernière sauvegarde exportée : {formatDateTime(meta.lastBackupAt)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-50 text-accent-700 ring-1 ring-accent-100">
              <HardDrive className="h-[22px] w-[22px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold tracking-tight text-navy-800">
                Données enregistrées
              </p>
              <div className="mt-2 space-y-1 text-sm">
                {summaryItems.map((item) => (
                  <p key={item.label} className="flex items-center justify-between gap-3">
                    <span className="text-navy-500">{item.label}</span>
                    <span className="font-semibold text-navy-800 tabular-nums">{item.value}</span>
                  </p>
                ))}
              </div>
              <p className="mt-2 text-xs text-navy-400">
                Dernier import : {formatDateTime(meta.lastImportAt)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          icon={DatabaseBackup}
          title="Sauvegarder et restaurer"
          description="Exportez régulièrement une sauvegarde pour ne pas perdre vos données."
        />
        <div className="flex flex-wrap gap-3 p-5">
          <Button icon={Download} onClick={handleExport}>
            Exporter une sauvegarde JSON
          </Button>
          <Button variant="secondary" icon={Upload} onClick={handleImportClick}>
            Importer une sauvegarde
          </Button>
          <Button variant="danger" icon={Trash2} onClick={handleReset}>
            Effacer toutes les données
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </Card>

      {importErrors.length > 0 ? (
        <Card className="border-red-200 bg-red-50/40">
          <CardHeader
            icon={AlertTriangle}
            title="Erreurs détectées dans le fichier importé"
            description="Aucune donnée n’a été modifiée."
          />
          <ul className="list-disc space-y-1 p-5 pl-9 text-sm text-red-700">
            {importErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          icon={ShieldCheck}
          title="À propos du stockage local"
          description="Informations importantes sur la conservation de vos données."
        />
        <div className="space-y-3 p-5 text-sm text-navy-500">
          <p className="flex gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
            Vos données sont enregistrées uniquement dans le stockage local (LocalStorage) de ce
            navigateur, sur cet appareil. Aucune information n’est envoyée sur Internet.
          </p>
          <p className="flex gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
            Le stockage local peut être effacé si vous videz le cache du navigateur, utilisez le
            mode navigation privée ou changez d’appareil ou de profil de navigateur. Les données ne
            sont pas synchronisées entre appareils.
          </p>
          <p className="flex gap-2.5">
            <DatabaseBackup className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
            Pour éviter toute perte, exportez régulièrement une sauvegarde JSON et conservez-la dans
            un endroit sûr (clé USB, espace personnel). Vous pourrez la réimporter à tout moment.
          </p>
        </div>
      </Card>
    </div>
  )
}
