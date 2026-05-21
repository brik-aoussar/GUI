'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  promotions, 
  filieres,
  modules,
  sousModules,
  getClassement,
  getEtudiantsByPromotion,
  getModulesByPromotion,
  getSousModulesByModule,
  getNotesByEtudiant,
} from '@/lib/mock-data'
import { 
  FileText, 
  Download,
  GraduationCap,
  Search,
} from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function ResultatsPage() {
  const { user } = useAuth()
  const [selectedPromotion, setSelectedPromotion] = useState<string>('1')
  const [searchTerm, setSearchTerm] = useState('')

  if (!user) return null

  // Filter promotions based on role
  const availablePromotions = user.role === 'RESPONSABLE_FILIERE' && user.filiereId
    ? promotions.filter(p => p.filiereId === user.filiereId)
    : promotions

  const classement = selectedPromotion ? getClassement(parseInt(selectedPromotion)) : []
  const promotionModules = selectedPromotion ? getModulesByPromotion(parseInt(selectedPromotion)) : []

  // Filter by search
  let filteredClassement = classement
  if (searchTerm) {
    const term = searchTerm.toLowerCase()
    filteredClassement = classement.filter(c =>
      c.etudiant.nom.toLowerCase().includes(term) ||
      c.etudiant.prenom.toLowerCase().includes(term) ||
      c.etudiant.cne.toLowerCase().includes(term)
    )
  }

  const getPromotionName = () => {
    return promotions.find(p => p.id === parseInt(selectedPromotion))?.intitule || ''
  }

  const getMoyenneColor = (moyenne: number) => {
    if (moyenne >= 16) return 'bg-accent/10 text-accent'
    if (moyenne >= 12) return 'bg-primary/10 text-primary'
    if (moyenne >= 10) return 'bg-warning/10 text-warning'
    return 'bg-destructive/10 text-destructive'
  }

  const getStudentModuleAverage = (etudiantId: number, moduleId: number) => {
    const moduleSousModules = getSousModulesByModule(moduleId)
    const etudiantNotes = getNotesByEtudiant(etudiantId)
    
    let total = 0
    let coefTotal = 0
    
    moduleSousModules.forEach(sm => {
      const note = etudiantNotes.find(n => n.sousModuleId === sm.id)
      if (note) {
        total += note.valeur * sm.coefficient
        coefTotal += sm.coefficient
      }
    })
    
    return coefTotal > 0 ? total / coefTotal : null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Résultats par Classe
          </h1>
          <p className="text-muted-foreground">
            Tableau récapitulatif des notes et moyennes
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Exporter PDF
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="space-y-2">
              <Label>Promotion</Label>
              <Select value={selectedPromotion} onValueChange={setSelectedPromotion}>
                <SelectTrigger className="w-[250px]">
                  <GraduationCap className="h-4 w-4 mr-2" />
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
            <div className="space-y-2 flex-1">
              <Label>Recherche</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, CNE..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tableau Récapitulatif - {getPromotionName()}</CardTitle>
          <CardDescription>
            {filteredClassement.length} étudiant(s) - {promotionModules.length} module(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground sticky left-0 bg-card z-10">Rang</th>
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground sticky left-12 bg-card z-10">CNE</th>
                  <th className="text-left py-3 px-3 font-medium text-muted-foreground sticky left-28 bg-card z-10 min-w-[150px]">Nom Complet</th>
                  {promotionModules.map(m => (
                    <th key={m.id} className="text-center py-3 px-3 font-medium text-muted-foreground min-w-[100px]">
                      <div className="flex flex-col items-center">
                        <span>{m.code}</span>
                        <span className="text-xs font-normal">Coef. {m.coefficient}</span>
                      </div>
                    </th>
                  ))}
                  <th className="text-center py-3 px-3 font-medium text-muted-foreground bg-primary/5 min-w-[100px]">Moyenne</th>
                  <th className="text-center py-3 px-3 font-medium text-muted-foreground">Décision</th>
                </tr>
              </thead>
              <tbody>
                {filteredClassement.map((item) => (
                  <tr 
                    key={item.etudiant.id} 
                    className={`border-b border-border/50 hover:bg-muted/50 transition-colors ${
                      item.moyenne < 10 ? 'bg-destructive/5' : ''
                    }`}
                  >
                    <td className="py-3 px-3 sticky left-0 bg-inherit">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                        item.rang === 1 ? 'bg-yellow-100 text-yellow-800' :
                        item.rang === 2 ? 'bg-gray-100 text-gray-800' :
                        item.rang === 3 ? 'bg-amber-100 text-amber-800' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {item.rang}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-muted-foreground text-xs sticky left-12 bg-inherit">
                      {item.etudiant.cne}
                    </td>
                    <td className="py-3 px-3 font-medium text-foreground sticky left-28 bg-inherit">
                      {item.etudiant.nom} {item.etudiant.prenom}
                    </td>
                    {promotionModules.map(m => {
                      const moduleAvg = getStudentModuleAverage(item.etudiant.id, m.id)
                      return (
                        <td key={m.id} className="py-3 px-3 text-center">
                          {moduleAvg !== null ? (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getMoyenneColor(moduleAvg)}`}>
                              {moduleAvg.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">--</span>
                          )}
                        </td>
                      )
                    })}
                    <td className="py-3 px-3 text-center bg-primary/5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getMoyenneColor(item.moyenne)}`}>
                        {item.moyenne.toFixed(2)}/20
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {item.moyenne >= 10 ? (
                        <Badge className="bg-accent/10 text-accent hover:bg-accent/20">Admis</Badge>
                      ) : (
                        <Badge variant="destructive">Ajourné</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredClassement.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Aucun résultat trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
