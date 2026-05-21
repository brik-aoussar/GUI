'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  etudiants, 
  promotions,
  Etudiant,
  StatutEtudiant,
} from '@/lib/mock-data'
import { 
  Users, 
  Search, 
  Upload, 
  MoreHorizontal, 
  Edit, 
  Archive, 
  Eye,
  UserPlus,
  Download,
  Filter,
  Mail,
  Calendar,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'

export default function EtudiantsPage() {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPromotion, setFilterPromotion] = useState<string>('all')
  const [filterStatut, setFilterStatut] = useState<string>('all')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  // Form state for new student
  const [newEtudiant, setNewEtudiant] = useState({
    cne: '',
    nom: '',
    prenom: '',
    email: '',
    dateNaissance: '',
    promotionId: '',
  })

  if (!user) return null

  // Filter students based on user role
  let filteredEtudiants = [...etudiants]
  
  if (user.role === 'RESPONSABLE_FILIERE' && user.filiereId) {
    const filierePromotions = promotions.filter(p => p.filiereId === user.filiereId)
    filteredEtudiants = etudiants.filter(e => 
      filierePromotions.some(p => p.id === e.promotionId)
    )
  }

  // Apply search and filters
  if (searchTerm) {
    const term = searchTerm.toLowerCase()
    filteredEtudiants = filteredEtudiants.filter(e =>
      e.nom.toLowerCase().includes(term) ||
      e.prenom.toLowerCase().includes(term) ||
      e.cne.toLowerCase().includes(term) ||
      e.email.toLowerCase().includes(term)
    )
  }

  if (filterPromotion !== 'all') {
    filteredEtudiants = filteredEtudiants.filter(e => e.promotionId === parseInt(filterPromotion))
  }

  if (filterStatut !== 'all') {
    filteredEtudiants = filteredEtudiants.filter(e => e.statut === filterStatut)
  }

  // Pagination
  const totalPages = Math.ceil(filteredEtudiants.length / itemsPerPage)
  const paginatedEtudiants = filteredEtudiants.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const getStatutBadge = (statut: StatutEtudiant) => {
    switch (statut) {
      case 'ACTIF':
        return <span className="badge-success">Actif</span>
      case 'ARCHIVE':
        return <span className="badge-neutral">Archive</span>
      case 'SUSPENDU':
        return <span className="badge-destructive">Suspendu</span>
    }
  }

  const getPromotionName = (promotionId: number) => {
    return promotions.find(p => p.id === promotionId)?.intitule || 'N/A'
  }

  const handleAddStudent = () => {
    // TODO: Implement API call to add student
    setIsAddDialogOpen(false)
    setNewEtudiant({
      cne: '',
      nom: '',
      prenom: '',
      email: '',
      dateNaissance: '',
      promotionId: '',
    })
  }

  const handleViewStudent = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant)
    setIsViewDialogOpen(true)
  }

  const availablePromotions = user.role === 'RESPONSABLE_FILIERE' && user.filiereId
    ? promotions.filter(p => p.filiereId === user.filiereId)
    : promotions

  const activeFiltersCount = [filterPromotion !== 'all', filterStatut !== 'all'].filter(Boolean).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="page-title flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              Gestion des Etudiants
            </h1>
            <p className="page-description mt-1">
              {filteredEtudiants.length} etudiant(s) au total
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Importer Excel
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Nouvel Etudiant
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                  <DialogTitle>Inscrire un Etudiant</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations pour creer un nouveau dossier etudiant
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cne">CNE *</Label>
                      <Input
                        id="cne"
                        placeholder="R130XXX"
                        value={newEtudiant.cne}
                        onChange={(e) => setNewEtudiant(prev => ({ ...prev, cne: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateNaissance">Date de naissance *</Label>
                      <Input
                        id="dateNaissance"
                        type="date"
                        value={newEtudiant.dateNaissance}
                        onChange={(e) => setNewEtudiant(prev => ({ ...prev, dateNaissance: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nom">Nom *</Label>
                      <Input
                        id="nom"
                        placeholder="Nom de famille"
                        value={newEtudiant.nom}
                        onChange={(e) => setNewEtudiant(prev => ({ ...prev, nom: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="prenom">Prenom *</Label>
                      <Input
                        id="prenom"
                        placeholder="Prenom"
                        value={newEtudiant.prenom}
                        onChange={(e) => setNewEtudiant(prev => ({ ...prev, prenom: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email institutionnel *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="prenom.nom@etu.ecole.ma"
                      value={newEtudiant.email}
                      onChange={(e) => setNewEtudiant(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="promotion">Promotion *</Label>
                    <Select 
                      value={newEtudiant.promotionId}
                      onValueChange={(value) => setNewEtudiant(prev => ({ ...prev, promotionId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selectionner une promotion" />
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
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddStudent}>
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom, CNE ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={filterPromotion} onValueChange={setFilterPromotion}>
                <SelectTrigger className="w-[180px]">
                  <GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Promotion" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les promotions</SelectItem>
                  {availablePromotions.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.intitule}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatut} onValueChange={setFilterStatut}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous statuts</SelectItem>
                  <SelectItem value="ACTIF">Actif</SelectItem>
                  <SelectItem value="ARCHIVE">Archive</SelectItem>
                  <SelectItem value="SUSPENDU">Suspendu</SelectItem>
                </SelectContent>
              </Select>
              {activeFiltersCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setFilterPromotion('all')
                    setFilterStatut('all')
                  }}
                  className="text-muted-foreground"
                >
                  Effacer filtres ({activeFiltersCount})
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Liste des Etudiants</CardTitle>
              <CardDescription>
                Affichage de {paginatedEtudiants.length} sur {filteredEtudiants.length} etudiants
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Colonnes
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Etudiant</th>
                  <th className="hidden md:table-cell">CNE</th>
                  <th className="hidden lg:table-cell">Email</th>
                  <th className="hidden md:table-cell">Promotion</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEtudiants.map((etudiant) => (
                  <tr key={etudiant.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                            {etudiant.prenom[0]}{etudiant.nom[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{etudiant.nom} {etudiant.prenom}</p>
                          <p className="text-xs text-muted-foreground md:hidden">{etudiant.cne}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="font-mono text-muted-foreground">{etudiant.cne}</span>
                    </td>
                    <td className="hidden lg:table-cell text-muted-foreground">{etudiant.email}</td>
                    <td className="hidden md:table-cell">
                      <Badge variant="outline" className="font-normal">
                        {getPromotionName(etudiant.promotionId)}
                      </Badge>
                    </td>
                    <td>{getStatutBadge(etudiant.statut)}</td>
                    <td className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleViewStudent(etudiant)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir le profil
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive">
                            <Archive className="h-4 w-4 mr-2" />
                            Archiver
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEtudiants.length === 0 && (
            <div className="empty-state">
              <Users className="empty-state-icon" />
              <h3 className="empty-state-title">Aucun etudiant trouve</h3>
              <p className="empty-state-description">
                Modifiez vos filtres ou ajoutez un nouvel etudiant
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} sur {totalPages}
              </p>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8"
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Student Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Profil Etudiant</DialogTitle>
            <DialogDescription>Informations detaillees de l&apos;etudiant</DialogDescription>
          </DialogHeader>
          {selectedEtudiant && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-xl">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl font-semibold">
                    {selectedEtudiant.prenom[0]}{selectedEtudiant.nom[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    {selectedEtudiant.prenom} {selectedEtudiant.nom}
                  </h3>
                  <p className="text-sm text-muted-foreground font-mono">{selectedEtudiant.cne}</p>
                </div>
                {getStatutBadge(selectedEtudiant.statut)}
              </div>

              {/* Details Grid */}
              <div className="grid gap-4">
                <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
                  <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium text-foreground">{selectedEtudiant.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
                  <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date de naissance</p>
                    <p className="text-sm font-medium text-foreground">
                      {new Date(selectedEtudiant.dateNaissance).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
                  <GraduationCap className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Promotion</p>
                    <p className="text-sm font-medium text-foreground">
                      {getPromotionName(selectedEtudiant.promotionId)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Fermer
            </Button>
            <Button>
              Voir les notes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
