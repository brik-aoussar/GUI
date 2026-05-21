'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  promotions, 
  filieres,
  etudiants,
  getEtudiantsByPromotion,
} from '@/lib/mock-data'
import { 
  GraduationCap, 
  Plus, 
  Edit, 
  Users,
  Calendar,
  Building,
} from 'lucide-react'

export default function PromotionsPage() {
  const { user } = useAuth()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [filterFiliere, setFilterFiliere] = useState<string>('all')

  const [newPromotion, setNewPromotion] = useState({
    intitule: '',
    annee: '',
    filiereId: '',
  })

  if (!user) return null

  // Filter promotions
  let filteredPromotions = [...promotions]
  if (filterFiliere !== 'all') {
    filteredPromotions = filteredPromotions.filter(p => p.filiereId === parseInt(filterFiliere))
  }

  const getFiliereName = (filiereId: number) => {
    return filieres.find(f => f.id === filiereId)?.intitule || 'N/A'
  }

  const getFiliereCode = (filiereId: number) => {
    return filieres.find(f => f.id === filiereId)?.code || 'N/A'
  }

  const getStudentCount = (promotionId: number) => {
    return etudiants.filter(e => e.promotionId === promotionId && e.statut === 'ACTIF').length
  }

  const handleAddPromotion = () => {
    // TODO: Implement API call to add promotion
    setIsAddOpen(false)
    setNewPromotion({
      intitule: '',
      annee: '',
      filiereId: '',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            Gestion des Promotions
          </h1>
          <p className="text-muted-foreground">
            {filteredPromotions.length} promotion(s) - {filieres.length} filière(s)
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Promotion
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle Promotion</DialogTitle>
              <DialogDescription>
                Créez une nouvelle promotion pour une filière
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="intitule">Intitulé</Label>
                <Input
                  id="intitule"
                  placeholder="GI 1ère Année"
                  value={newPromotion.intitule}
                  onChange={(e) => setNewPromotion(prev => ({ ...prev, intitule: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="annee">Année universitaire</Label>
                  <Input
                    id="annee"
                    placeholder="2024-2025"
                    value={newPromotion.annee}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, annee: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filiere">Filière</Label>
                  <Select 
                    value={newPromotion.filiereId}
                    onValueChange={(value) => setNewPromotion(prev => ({ ...prev, filiereId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {filieres.map(f => (
                        <SelectItem key={f.id} value={f.id.toString()}>
                          {f.code} - {f.intitule}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddPromotion}>
                Créer la promotion
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Label className="text-muted-foreground">Filtrer par filière :</Label>
            <Select value={filterFiliere} onValueChange={setFilterFiliere}>
              <SelectTrigger className="w-[200px]">
                <Building className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les filières</SelectItem>
                {filieres.map(f => (
                  <SelectItem key={f.id} value={f.id.toString()}>
                    {f.code} - {f.intitule}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Promotions Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPromotions.map((promotion) => {
          const studentCount = getStudentCount(promotion.id)
          return (
            <Card key={promotion.id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <GraduationCap className="h-5 w-5 text-primary" />
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="text-lg mt-2">{promotion.intitule}</CardTitle>
                <CardDescription>
                  <Badge variant="secondary" className="text-xs">
                    {getFiliereCode(promotion.filiereId)}
                  </Badge>
                  <span className="ml-2">{getFiliereName(promotion.filiereId)}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {promotion.annee}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    {studentCount} étudiant(s)
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredPromotions.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Aucune promotion trouvée</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
