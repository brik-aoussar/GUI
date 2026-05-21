// Types
export type UserRole = 'ADMIN' | 'RESPONSABLE_PLANNING' | 'RESPONSABLE_FILIERE' | 'ENSEIGNANT'
export type StatutEtudiant = 'ACTIF' | 'ARCHIVE' | 'SUSPENDU'
export type TypeNote = 'NORMALE' | 'RATTRAPAGE'
export type Grade = 'PROFESSEUR' | 'MAITRE_CONFERENCE' | 'ASSISTANT'

export interface Utilisateur {
  id: number
  login: string
  nom: string
  prenom: string
  email: string
  role: UserRole
  filiereId?: number
  actif: boolean
}

export interface Filiere {
  id: number
  code: string
  intitule: string
  domaine: string
  responsableId?: number
}

export interface Promotion {
  id: number
  intitule: string
  annee: string
  filiereId: number
}

export interface Etudiant {
  id: number
  cne: string
  nom: string
  prenom: string
  email: string
  dateNaissance: string
  promotionId: number
  statut: StatutEtudiant
}

export interface Module {
  id: number
  code: string
  intitule: string
  coefficient: number
  promotionId: number
}

export interface SousModule {
  id: number
  code: string
  intitule: string
  coefficient: number
  moduleId: number
  enseignantId?: number
}

export interface Note {
  id: number
  etudiantId: number
  sousModuleId: number
  valeur: number
  typeNote: TypeNote
  dateSaisie: string
}

export interface Enseignant {
  id: number
  utilisateurId: number
  matricule: string
  specialite: string
  grade: Grade
}

// Mock Data
export const utilisateurs: Utilisateur[] = [
  { id: 1, login: 'admin', nom: 'Admin', prenom: 'System', email: 'admin@ecole.ma', role: 'ADMIN', actif: true },
  { id: 2, login: 'resp.planning', nom: 'Alami', prenom: 'Mohammed', email: 'malami@ecole.ma', role: 'RESPONSABLE_PLANNING', actif: true },
  { id: 3, login: 'resp.gi', nom: 'Bennis', prenom: 'Fatima', email: 'fbennis@ecole.ma', role: 'RESPONSABLE_FILIERE', filiereId: 1, actif: true },
  { id: 4, login: 'prof.java', nom: 'Chraibi', prenom: 'Ahmed', email: 'achraibi@ecole.ma', role: 'ENSEIGNANT', actif: true },
  { id: 5, login: 'prof.web', nom: 'Drissi', prenom: 'Sara', email: 'sdrissi@ecole.ma', role: 'ENSEIGNANT', actif: true },
]

export const filieres: Filiere[] = [
  { id: 1, code: 'GI', intitule: 'Génie Informatique', domaine: 'Informatique', responsableId: 3 },
  { id: 2, code: 'GC', intitule: 'Génie Civil', domaine: 'Construction', responsableId: undefined },
  { id: 3, code: 'GE', intitule: 'Génie Électrique', domaine: 'Électronique', responsableId: undefined },
]

export const promotions: Promotion[] = [
  { id: 1, intitule: 'GI 1ère Année', annee: '2024-2025', filiereId: 1 },
  { id: 2, intitule: 'GI 2ème Année', annee: '2024-2025', filiereId: 1 },
  { id: 3, intitule: 'GI 3ème Année', annee: '2024-2025', filiereId: 1 },
  { id: 4, intitule: 'GC 1ère Année', annee: '2024-2025', filiereId: 2 },
  { id: 5, intitule: 'GE 1ère Année', annee: '2024-2025', filiereId: 3 },
]

export const etudiants: Etudiant[] = [
  { id: 1, cne: 'R130001', nom: 'El Fassi', prenom: 'Youssef', email: 'yelfassi@etu.ecole.ma', dateNaissance: '2002-03-15', promotionId: 1, statut: 'ACTIF' },
  { id: 2, cne: 'R130002', nom: 'Tazi', prenom: 'Imane', email: 'itazi@etu.ecole.ma', dateNaissance: '2001-07-22', promotionId: 1, statut: 'ACTIF' },
  { id: 3, cne: 'R130003', nom: 'Amrani', prenom: 'Karim', email: 'kamrani@etu.ecole.ma', dateNaissance: '2002-11-08', promotionId: 1, statut: 'ACTIF' },
  { id: 4, cne: 'R130004', nom: 'Bennani', prenom: 'Leila', email: 'lbennani@etu.ecole.ma', dateNaissance: '2001-05-30', promotionId: 1, statut: 'ACTIF' },
  { id: 5, cne: 'R130005', nom: 'Kettani', prenom: 'Omar', email: 'okettani@etu.ecole.ma', dateNaissance: '2002-09-12', promotionId: 1, statut: 'ACTIF' },
  { id: 6, cne: 'R130006', nom: 'Slaoui', prenom: 'Nadia', email: 'nslaoui@etu.ecole.ma', dateNaissance: '2001-12-03', promotionId: 2, statut: 'ACTIF' },
  { id: 7, cne: 'R130007', nom: 'Berrada', prenom: 'Hassan', email: 'hberrada@etu.ecole.ma', dateNaissance: '2000-04-18', promotionId: 2, statut: 'ACTIF' },
  { id: 8, cne: 'R130008', nom: 'Ouazzani', prenom: 'Salma', email: 'souazzani@etu.ecole.ma', dateNaissance: '2001-08-25', promotionId: 2, statut: 'SUSPENDU' },
  { id: 9, cne: 'R130009', nom: 'Filali', prenom: 'Rachid', email: 'rfilali@etu.ecole.ma', dateNaissance: '2002-01-10', promotionId: 3, statut: 'ACTIF' },
  { id: 10, cne: 'R130010', nom: 'Sahraoui', prenom: 'Zineb', email: 'zsahraoui@etu.ecole.ma', dateNaissance: '2001-06-28', promotionId: 3, statut: 'ARCHIVE' },
]

export const modules: Module[] = [
  { id: 1, code: 'INF101', intitule: 'Programmation Java', coefficient: 4, promotionId: 1 },
  { id: 2, code: 'INF102', intitule: 'Développement Web', coefficient: 3, promotionId: 1 },
  { id: 3, code: 'INF103', intitule: 'Bases de Données', coefficient: 4, promotionId: 1 },
  { id: 4, code: 'MTH101', intitule: 'Mathématiques', coefficient: 3, promotionId: 1 },
  { id: 5, code: 'INF201', intitule: 'Génie Logiciel', coefficient: 4, promotionId: 2 },
  { id: 6, code: 'INF202', intitule: 'Réseaux', coefficient: 3, promotionId: 2 },
]

export const sousModules: SousModule[] = [
  { id: 1, code: 'INF101-1', intitule: 'Java POO', coefficient: 2, moduleId: 1, enseignantId: 4 },
  { id: 2, code: 'INF101-2', intitule: 'Java Avancé', coefficient: 2, moduleId: 1, enseignantId: 4 },
  { id: 3, code: 'INF102-1', intitule: 'HTML/CSS', coefficient: 1.5, moduleId: 2, enseignantId: 5 },
  { id: 4, code: 'INF102-2', intitule: 'JavaScript', coefficient: 1.5, moduleId: 2, enseignantId: 5 },
  { id: 5, code: 'INF103-1', intitule: 'SQL', coefficient: 2, moduleId: 3, enseignantId: undefined },
  { id: 6, code: 'INF103-2', intitule: 'NoSQL', coefficient: 2, moduleId: 3, enseignantId: undefined },
]

export const enseignants: Enseignant[] = [
  { id: 1, utilisateurId: 4, matricule: 'ENS001', specialite: 'Développement Java', grade: 'PROFESSEUR' },
  { id: 2, utilisateurId: 5, matricule: 'ENS002', specialite: 'Développement Web', grade: 'MAITRE_CONFERENCE' },
]

export const notes: Note[] = [
  // Étudiant 1 - Java POO
  { id: 1, etudiantId: 1, sousModuleId: 1, valeur: 15.5, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 2, etudiantId: 1, sousModuleId: 2, valeur: 14.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 3, etudiantId: 1, sousModuleId: 3, valeur: 16.0, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  { id: 4, etudiantId: 1, sousModuleId: 4, valeur: 13.5, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  // Étudiant 2
  { id: 5, etudiantId: 2, sousModuleId: 1, valeur: 17.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 6, etudiantId: 2, sousModuleId: 2, valeur: 16.5, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 7, etudiantId: 2, sousModuleId: 3, valeur: 18.0, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  { id: 8, etudiantId: 2, sousModuleId: 4, valeur: 15.0, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  // Étudiant 3
  { id: 9, etudiantId: 3, sousModuleId: 1, valeur: 8.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 10, etudiantId: 3, sousModuleId: 1, valeur: 11.0, typeNote: 'RATTRAPAGE', dateSaisie: '2025-01-10' },
  { id: 11, etudiantId: 3, sousModuleId: 2, valeur: 9.5, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 12, etudiantId: 3, sousModuleId: 3, valeur: 12.0, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  { id: 13, etudiantId: 3, sousModuleId: 4, valeur: 10.5, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  // Étudiant 4
  { id: 14, etudiantId: 4, sousModuleId: 1, valeur: 14.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 15, etudiantId: 4, sousModuleId: 2, valeur: 13.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 16, etudiantId: 4, sousModuleId: 3, valeur: 15.5, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  { id: 17, etudiantId: 4, sousModuleId: 4, valeur: 14.5, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  // Étudiant 5
  { id: 18, etudiantId: 5, sousModuleId: 1, valeur: 12.0, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 19, etudiantId: 5, sousModuleId: 2, valeur: 11.5, typeNote: 'NORMALE', dateSaisie: '2024-12-15' },
  { id: 20, etudiantId: 5, sousModuleId: 3, valeur: 13.0, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
  { id: 21, etudiantId: 5, sousModuleId: 4, valeur: 12.5, typeNote: 'NORMALE', dateSaisie: '2024-12-16' },
]

// Helper functions
export function getEtudiantsByPromotion(promotionId: number): Etudiant[] {
  return etudiants.filter(e => e.promotionId === promotionId && e.statut === 'ACTIF')
}

export function getModulesByPromotion(promotionId: number): Module[] {
  return modules.filter(m => m.promotionId === promotionId)
}

export function getSousModulesByModule(moduleId: number): SousModule[] {
  return sousModules.filter(sm => sm.moduleId === moduleId)
}

export function getNotesByEtudiant(etudiantId: number): Note[] {
  return notes.filter(n => n.etudiantId === etudiantId)
}

export function getNotesBySousModule(sousModuleId: number): Note[] {
  return notes.filter(n => n.sousModuleId === sousModuleId)
}

export function getPromotionsByFiliere(filiereId: number): Promotion[] {
  return promotions.filter(p => p.filiereId === filiereId)
}

export function getUtilisateurByRole(role: UserRole): Utilisateur[] {
  return utilisateurs.filter(u => u.role === role && u.actif)
}

export function calculerMoyenneEtudiant(etudiantId: number): number {
  const notesEtudiant = getNotesByEtudiant(etudiantId)
  if (notesEtudiant.length === 0) return 0
  
  let totalPondere = 0
  let totalCoef = 0
  
  notesEtudiant.forEach(note => {
    const sousModule = sousModules.find(sm => sm.id === note.sousModuleId)
    if (sousModule) {
      // Prendre la meilleure note entre normale et rattrapage
      const autresNotes = notesEtudiant.filter(n => n.sousModuleId === note.sousModuleId)
      const meilleureNote = Math.max(...autresNotes.map(n => n.valeur))
      if (note.valeur === meilleureNote) {
        totalPondere += note.valeur * sousModule.coefficient
        totalCoef += sousModule.coefficient
      }
    }
  })
  
  return totalCoef > 0 ? Math.round((totalPondere / totalCoef) * 100) / 100 : 0
}

export function getClassement(promotionId: number): Array<{ etudiant: Etudiant; moyenne: number; rang: number }> {
  const etudiantsPromo = getEtudiantsByPromotion(promotionId)
  const classement = etudiantsPromo
    .map(e => ({
      etudiant: e,
      moyenne: calculerMoyenneEtudiant(e.id),
      rang: 0
    }))
    .sort((a, b) => b.moyenne - a.moyenne)
    .map((item, index) => ({ ...item, rang: index + 1 }))
  
  return classement
}

export function getTauxReussite(promotionId: number): number {
  const classement = getClassement(promotionId)
  if (classement.length === 0) return 0
  const reussis = classement.filter(c => c.moyenne >= 10).length
  return Math.round((reussis / classement.length) * 100)
}
