'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  etudiants, 
  promotions, 
  modules, 
  sousModules,
  notes,
  getEtudiantsByPromotion,
  getSousModulesByModule,
  Note,
  TypeNote,
} from '@/lib/mock-data'
import { Save, Upload, CheckCircle, AlertCircle, ClipboardList, BookOpen } from 'lucide-react'

interface NoteEntry {
  etudiantId: number
  etudiantNom: string
  etudiantPrenom: string
  cne: string
  noteNormale: number | null
  noteRattrapage: number | null
  isModified: boolean
}

export default function NotesPage() {
  const { user } = useAuth()
  const [selectedPromotion, setSelectedPromotion] = useState<string>('')
  const [selectedModule, setSelectedModule] = useState<string>('')
  const [selectedSousModule, setSelectedSousModule] = useState<string>('')
  const [notesData, setNotesData] = useState<NoteEntry[]>([])
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [error, setError] = useState('')

  if (!user) return null

  // Filter modules based on enseignant (for enseignant role)
  const enseignantSousModules = user.role === 'ENSEIGNANT' 
    ? sousModules.filter(sm => sm.enseignantId === 4 || sm.enseignantId === 5) // Demo: show some sous-modules
    : sousModules

  const availableModules = modules.filter(m => 
    enseignantSousModules.some(sm => sm.moduleId === m.id)
  )

  const availablePromotions = promotions.filter(p => 
    availableModules.some(m => m.promotionId === p.id)
  )

  const handlePromotionChange = (value: string) => {
    setSelectedPromotion(value)
    setSelectedModule('')
    setSelectedSousModule('')
    setNotesData([])
  }

  const handleModuleChange = (value: string) => {
    setSelectedModule(value)
    setSelectedSousModule('')
    setNotesData([])
  }

  const handleSousModuleChange = (value: string) => {
    setSelectedSousModule(value)
    loadNotes(parseInt(value))
  }

  const loadNotes = (sousModuleId: number) => {
    if (!selectedPromotion) return

    const etudiantsPromo = getEtudiantsByPromotion(parseInt(selectedPromotion))
    
    const data: NoteEntry[] = etudiantsPromo.map(e => {
      const notesEtudiant = notes.filter(n => n.etudiantId === e.id && n.sousModuleId === sousModuleId)
      const noteNormale = notesEtudiant.find(n => n.typeNote === 'NORMALE')
      const noteRattrapage = notesEtudiant.find(n => n.typeNote === 'RATTRAPAGE')

      return {
        etudiantId: e.id,
        etudiantNom: e.nom,
        etudiantPrenom: e.prenom,
        cne: e.cne,
        noteNormale: noteNormale?.valeur ?? null,
        noteRattrapage: noteRattrapage?.valeur ?? null,
        isModified: false,
      }
    })

    setNotesData(data)
  }

  const handleNoteChange = (etudiantId: number, type: 'normale' | 'rattrapage', value: string) => {
    setError('')
    const numValue = value === '' ? null : parseFloat(value)
    
    if (numValue !== null && (numValue < 0 || numValue > 20)) {
      setError('La note doit être comprise entre 0 et 20')
      return
    }

    setNotesData(prev => prev.map(entry => {
      if (entry.etudiantId === etudiantId) {
        return {
          ...entry,
          [type === 'normale' ? 'noteNormale' : 'noteRattrapage']: numValue,
          isModified: true,
        }
      }
      return entry
    }))
  }

  const handleSave = () => {
    // TODO: Implement API call to save notes
    setNotesData(prev => prev.map(entry => ({ ...entry, isModified: false })))
    setShowSuccessDialog(true)
  }

  const hasModifiedNotes = notesData.some(n => n.isModified)

  const filteredModules = availableModules.filter(m => 
    selectedPromotion ? m.promotionId === parseInt(selectedPromotion) : false
  )

  const filteredSousModules = selectedModule 
    ? getSousModulesByModule(parseInt(selectedModule)).filter(sm =>
        user.role === 'ENSEIGNANT' ? enseignantSousModules.some(esm => esm.id === sm.id) : true
      )
    : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            Saisie des Notes
          </h1>
          <p className="text-muted-foreground">Saisissez les notes des étudiants par sous-module</p>
        </div>
        <Button disabled={!hasModifiedNotes} onClick={handleSave}>
          <Save className="h-4 w-4 mr-2" />
          Enregistrer
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Sélection du Sous-Module
          </CardTitle>
          <CardDescription>Choisissez la promotion, le module et le sous-module</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Promotion</Label>
              <Select value={selectedPromotion} onValueChange={handlePromotionChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une promotion" />
                </SelectTrigger>
                <SelectContent>
                  {availablePromotions.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.intitule}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Module</Label>
              <Select 
                value={selectedModule} 
                onValueChange={handleModuleChange}
                disabled={!selectedPromotion}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un module" />
                </SelectTrigger>
                <SelectContent>
                  {filteredModules.map(m => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.code} - {m.intitule}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sous-Module</Label>
              <Select 
                value={selectedSousModule} 
                onValueChange={handleSousModuleChange}
                disabled={!selectedModule}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un sous-module" />
                </SelectTrigger>
                <SelectContent>
                  {filteredSousModules.map(sm => (
                    <SelectItem key={sm.id} value={sm.id.toString()}>
                      {sm.code} - {sm.intitule}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Notes Table */}
      {selectedSousModule && notesData.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Notes des Étudiants</CardTitle>
              <CardDescription>
                {filteredSousModules.find(sm => sm.id === parseInt(selectedSousModule))?.intitule} - {notesData.length} étudiants
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Importer Excel
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">CNE</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Prénom</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Note Normale</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Note Rattrapage</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Meilleure</th>
                  </tr>
                </thead>
                <tbody>
                  {notesData.map((entry) => {
                    const meilleure = Math.max(entry.noteNormale ?? 0, entry.noteRattrapage ?? 0)
                    return (
                      <tr 
                        key={entry.etudiantId} 
                        className={`border-b border-border/50 transition-colors ${entry.isModified ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                      >
                        <td className="py-3 px-4 font-mono text-muted-foreground">{entry.cne}</td>
                        <td className="py-3 px-4 font-medium text-foreground">{entry.etudiantNom}</td>
                        <td className="py-3 px-4 text-foreground">{entry.etudiantPrenom}</td>
                        <td className="py-3 px-4">
                          <Input
                            type="number"
                            min="0"
                            max="20"
                            step="0.25"
                            value={entry.noteNormale ?? ''}
                            onChange={(e) => handleNoteChange(entry.etudiantId, 'normale', e.target.value)}
                            className="w-24 mx-auto text-center"
                            placeholder="--"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <Input
                            type="number"
                            min="0"
                            max="20"
                            step="0.25"
                            value={entry.noteRattrapage ?? ''}
                            onChange={(e) => handleNoteChange(entry.etudiantId, 'rattrapage', e.target.value)}
                            className="w-24 mx-auto text-center"
                            placeholder="--"
                            disabled={entry.noteNormale === null || (entry.noteNormale !== null && entry.noteNormale >= 10)}
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          {meilleure > 0 ? (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              meilleure >= 16 ? 'bg-accent/10 text-accent' :
                              meilleure >= 12 ? 'bg-primary/10 text-primary' :
                              meilleure >= 10 ? 'bg-warning/10 text-warning' :
                              'bg-destructive/10 text-destructive'
                            }`}>
                              {meilleure.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">--</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedSousModule && notesData.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Aucun étudiant dans cette promotion</p>
          </CardContent>
        </Card>
      )}

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-accent">
              <CheckCircle className="h-5 w-5" />
              Notes enregistrées
            </DialogTitle>
            <DialogDescription>
              Les notes ont été enregistrées avec succès dans la base de données.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShowSuccessDialog(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
