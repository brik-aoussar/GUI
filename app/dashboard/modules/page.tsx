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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { 
  modules, 
  sousModules,
  promotions,
  utilisateurs,
  Module,
  SousModule,
  getSousModulesByModule,
} from '@/lib/mock-data'
import { 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  User,
  Layers,
  GraduationCap,
} from 'lucide-react'

export default function ModulesPage() {
  const { user } = useAuth()
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false)
  const [isAddSousModuleOpen, setIsAddSousModuleOpen] = useState(false)
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null)
  const [filterPromotion, setFilterPromotion] = useState<string>('all')

  const [newModule, setNewModule] = useState({
    code: '',
    intitule: '',
    coefficient: '',
    promotionId: '',
  })

  const [newSousModule, setNewSousModule] = useState({
    code: '',
    intitule: '',
    coefficient: '',
    enseignantId: '',
  })

  if (!user) return null

  // Get enseignants for assignment
  const enseignants = utilisateurs.filter(u => u.role === 'ENSEIGNANT' && u.actif)

  // Filter modules
  let filteredModules = [...modules]
  if (filterPromotion !== 'all') {
    filteredModules = filteredModules.filter(m => m.promotionId === parseInt(filterPromotion))
  }

  const getPromotionName = (promotionId: number) => {
    return promotions.find(p => p.id === promotionId)?.intitule || 'N/A'
  }

  const getEnseignantName = (enseignantId?: number) => {
    if (!enseignantId) return 'Non assigné'
    const ens = utilisateurs.find(u => u.id === enseignantId)
    return ens ? `${ens.prenom} ${ens.nom}` : 'Non assigné'
  }

  const handleAddModule = () => {
    // TODO: Implement API call to add module
    setIsAddModuleOpen(false)
    setNewModule({
      code: '',
      intitule: '',
      coefficient: '',
      promotionId: '',
    })
  }

  const handleAddSousModule = () => {
    // TODO: Implement API call to add sous-module
    setIsAddSousModuleOpen(false)
    setNewSousModule({
      code: '',
      intitule: '',
      coefficient: '',
      enseignantId: '',
    })
  }

  const openAddSousModule = (moduleId: number) => {
    setSelectedModuleId(moduleId)
    setIsAddSousModuleOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Gestion des Modules
          </h1>
          <p className="text-muted-foreground">
            {filteredModules.length} module(s) - {sousModules.length} sous-module(s)
          </p>
        </div>
        <Dialog open={isAddModuleOpen} onOpenChange={setIsAddModuleOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Module
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau Module</DialogTitle>
              <DialogDescription>
                Créez un nouveau module pour une promotion
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    placeholder="INF101"
                    value={newModule.code}
                    onChange={(e) => setNewModule(prev => ({ ...prev, code: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coefficient">Coefficient</Label>
                  <Input
                    id="coefficient"
                    type="number"
                    min="1"
                    max="10"
                    placeholder="4"
                    value={newModule.coefficient}
                    onChange={(e) => setNewModule(prev => ({ ...prev, coefficient: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="intitule">Intitulé</Label>
                <Input
                  id="intitule"
                  placeholder="Programmation Java"
                  value={newModule.intitule}
                  onChange={(e) => setNewModule(prev => ({ ...prev, intitule: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="promotion">Promotion</Label>
                <Select 
                  value={newModule.promotionId}
                  onValueChange={(value) => setNewModule(prev => ({ ...prev, promotionId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une promotion" />
                  </SelectTrigger>
                  <SelectContent>
                    {promotions.map(p => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.intitule}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddModuleOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddModule}>
                Créer le module
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Label className="text-muted-foreground">Filtrer par promotion :</Label>
            <Select value={filterPromotion} onValueChange={setFilterPromotion}>
              <SelectTrigger className="w-[200px]">
                <GraduationCap className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les promotions</SelectItem>
                {promotions.map(p => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.intitule}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Modules List */}
      <div className="space-y-4">
        {filteredModules.map((module) => {
          const moduleSousModules = getSousModulesByModule(module.id)
          return (
            <Card key={module.id}>
              <Accordion type="single" collapsible>
                <AccordionItem value={`module-${module.id}`} className="border-none">
                  <AccordionTrigger className="px-6 hover:no-underline">
                    <div className="flex items-center gap-4 flex-1 text-left">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-muted-foreground">{module.code}</span>
                          <span className="font-semibold text-foreground">{module.intitule}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span>Coef. {module.coefficient}</span>
                          <span>{moduleSousModules.length} sous-module(s)</span>
                          <Badge variant="secondary" className="text-xs">
                            {getPromotionName(module.promotionId)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <div className="space-y-3 mt-2">
                      {moduleSousModules.map((sm) => (
                        <div 
                          key={sm.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 rounded bg-secondary">
                              <Layers className="h-4 w-4 text-secondary-foreground" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">{sm.code}</span>
                                <span className="font-medium text-foreground text-sm">{sm.intitule}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                                <span>Coef. {sm.coefficient}</span>
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {getEnseignantName(sm.enseignantId)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      {moduleSousModules.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Aucun sous-module pour ce module
                        </p>
                      )}

                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full mt-2"
                        onClick={() => openAddSousModule(module.id)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter un sous-module
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>
          )
        })}
      </div>

      {filteredModules.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Aucun module trouvé</p>
          </CardContent>
        </Card>
      )}

      {/* Add Sous-Module Dialog */}
      <Dialog open={isAddSousModuleOpen} onOpenChange={setIsAddSousModuleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau Sous-Module</DialogTitle>
            <DialogDescription>
              Ajoutez un sous-module au module sélectionné
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sm-code">Code</Label>
                <Input
                  id="sm-code"
                  placeholder="INF101-1"
                  value={newSousModule.code}
                  onChange={(e) => setNewSousModule(prev => ({ ...prev, code: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sm-coefficient">Coefficient</Label>
                <Input
                  id="sm-coefficient"
                  type="number"
                  min="1"
                  max="10"
                  step="0.5"
                  placeholder="2"
                  value={newSousModule.coefficient}
                  onChange={(e) => setNewSousModule(prev => ({ ...prev, coefficient: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sm-intitule">Intitulé</Label>
              <Input
                id="sm-intitule"
                placeholder="Java POO"
                value={newSousModule.intitule}
                onChange={(e) => setNewSousModule(prev => ({ ...prev, intitule: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="enseignant">Enseignant assigné</Label>
              <Select 
                value={newSousModule.enseignantId}
                onValueChange={(value) => setNewSousModule(prev => ({ ...prev, enseignantId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un enseignant (optionnel)" />
                </SelectTrigger>
                <SelectContent>
                  {enseignants.map(e => (
                    <SelectItem key={e.id} value={e.id.toString()}>
                      {e.prenom} {e.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddSousModuleOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleAddSousModule}>
              Créer le sous-module
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
