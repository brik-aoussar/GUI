'use client'

import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  etudiants, 
  modules, 
  promotions, 
  filieres,
  getClassement,
  getTauxReussite,
  getEtudiantsByPromotion,
} from '@/lib/mock-data'
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  TrendingUp, 
  Award, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Calendar,
  Clock
} from 'lucide-react'
import Link from 'next/link'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts'

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon,
  trend,
  trendValue,
  href,
  variant = 'default'
}: { 
  title: string
  value: string | number
  description?: string
  icon: React.ElementType
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  href?: string
  variant?: 'default' | 'success' | 'warning' | 'destructive'
}) {
  const iconColors = {
    default: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    destructive: 'bg-destructive/10 text-destructive',
  }

  const trendColors = {
    up: 'text-success',
    down: 'text-destructive',
    neutral: 'text-muted-foreground',
  }

  const content = (
    <Card className="stat-card group hover:shadow-lg hover:shadow-black/5 transition-all duration-200 hover:border-border/80">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2.5 rounded-xl ${iconColors[variant]} transition-transform group-hover:scale-110`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold text-foreground tracking-tight">{value}</div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          {trend && trendValue && (
            <div className={`flex items-center gap-1 text-xs font-medium ${trendColors[trend]}`}>
              {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {trendValue}
            </div>
          )}
        </div>
        {href && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <span className="text-xs text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
              Voir details <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }

  return content
}

function QuickAction({ 
  icon: Icon, 
  title, 
  description, 
  href 
}: { 
  icon: React.ElementType
  title: string
  description: string
  href: string 
}) {
  return (
    <Link href={href}>
      <div className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-muted/30 transition-all group">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground truncate">{description}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  // Calculate statistics
  const totalEtudiants = etudiants.filter(e => e.statut === 'ACTIF').length
  const totalModules = modules.length
  const totalPromotions = promotions.length
  const totalFilieres = filieres.length

  // Get classement for first promotion
  const classement = getClassement(1)
  const tauxReussite = getTauxReussite(1)
  const etudiantsEnEchec = classement.filter(c => c.moyenne < 10).length

  // Data for charts
  const performanceData = promotions.slice(0, 4).map(p => ({
    name: p.intitule.replace(' Annee', '').replace('ère', '').replace('ème', ''),
    reussite: getTauxReussite(p.id),
    effectif: getEtudiantsByPromotion(p.id).length,
  }))

  const repartitionData = [
    { name: 'Excellents', range: '≥16', value: classement.filter(c => c.moyenne >= 16).length, color: 'var(--chart-2)' },
    { name: 'Bons', range: '12-16', value: classement.filter(c => c.moyenne >= 12 && c.moyenne < 16).length, color: 'var(--chart-1)' },
    { name: 'Passables', range: '10-12', value: classement.filter(c => c.moyenne >= 10 && c.moyenne < 12).length, color: 'var(--chart-3)' },
    { name: 'En echec', range: '<10', value: classement.filter(c => c.moyenne < 10).length, color: 'var(--chart-5)' },
  ]

  const evolutionData = [
    { mois: 'Sept', moyenne: 11.2 },
    { mois: 'Oct', moyenne: 12.5 },
    { mois: 'Nov', moyenne: 12.8 },
    { mois: 'Dec', moyenne: 13.2 },
    { mois: 'Jan', moyenne: 13.5 },
    { mois: 'Fev', moyenne: 14.1 },
  ]

  const getRoleTitle = () => {
    switch (user.role) {
      case 'ADMIN': return 'Vue administrateur'
      case 'RESPONSABLE_PLANNING': return 'Responsable Planning et Evaluation'
      case 'RESPONSABLE_FILIERE': return `Filiere ${filieres.find(f => f.id === user.filiereId)?.intitule || ''}`
      case 'ENSEIGNANT': return 'Espace Enseignant'
      default: return 'Tableau de bord'
    }
  }

  const currentDate = new Date().toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="page-header mb-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Calendar className="w-4 h-4" />
            <span className="capitalize">{currentDate}</span>
          </div>
          <h1 className="page-title">Bonjour, {user.prenom}</h1>
          <p className="page-description">{getRoleTitle()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Clock className="w-4 h-4 mr-2" />
            Periode: 2024-2025
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Etudiants actifs" 
          value={totalEtudiants}
          description={`${totalFilieres} filieres actives`}
          icon={Users}
          trend="up"
          trendValue="+12%"
          href="/dashboard/etudiants"
        />
        <StatCard 
          title="Modules" 
          value={totalModules}
          description={`${totalPromotions} promotions`}
          icon={BookOpen}
          href="/dashboard/modules"
        />
        <StatCard 
          title="Taux de reussite" 
          value={`${tauxReussite}%`}
          description="GI 1ere Annee"
          icon={TrendingUp}
          variant="success"
          trend="up"
          trendValue="+5%"
          href="/dashboard/statistiques"
        />
        <StatCard 
          title="En difficulte" 
          value={etudiantsEnEchec}
          description="Moyenne < 10"
          icon={AlertTriangle}
          variant={etudiantsEnEchec > 0 ? 'warning' : 'default'}
          trend={etudiantsEnEchec > 0 ? 'down' : 'neutral'}
          trendValue={etudiantsEnEchec > 0 ? '-2' : '0'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Evolution Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Evolution des Moyennes</CardTitle>
              <CardDescription>Progression sur le semestre en cours</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/statistiques">
                Voir plus <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={evolutionData}>
                  <defs>
                    <linearGradient id="colorMoyenne" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis 
                    dataKey="mois" 
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={[10, 16]} 
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}/20`, 'Moyenne']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="moyenne" 
                    stroke="var(--chart-1)" 
                    strokeWidth={2}
                    fill="url(#colorMoyenne)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Repartition</CardTitle>
            <CardDescription>GI 1ere Annee - {classement.length} etudiants</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={repartitionData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {repartitionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                    }}
                    formatter={(value: number, name: string) => [value, name]}
                  />
                  <Legend 
                    verticalAlign="bottom"
                    formatter={(value, entry: { payload?: { range?: string } }) => (
                      <span className="text-xs text-muted-foreground">
                        {value} ({entry.payload?.range})
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Bar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Performance par Promotion</CardTitle>
            <CardDescription>Taux de reussite compare</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} width={60} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                    }}
                    formatter={(value: number) => [`${value}%`, 'Taux de reussite']}
                  />
                  <Bar 
                    dataKey="reussite" 
                    fill="var(--chart-1)" 
                    radius={[0, 6, 6, 0]} 
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Students */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="h-5 w-5 text-warning" />
                Classement GI 1ere Annee
              </CardTitle>
              <CardDescription>Top 5 des meilleurs etudiants</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/resultats">
                Voir tout <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-16">Rang</th>
                    <th>Etudiant</th>
                    <th className="text-right">Moyenne</th>
                  </tr>
                </thead>
                <tbody>
                  {classement.slice(0, 5).map((item) => (
                    <tr key={item.etudiant.id}>
                      <td>
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-semibold ${
                          item.rang === 1 ? 'bg-yellow-100 text-yellow-700' :
                          item.rang === 2 ? 'bg-gray-100 text-gray-700' :
                          item.rang === 3 ? 'bg-amber-100 text-amber-700' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {item.rang}
                        </span>
                      </td>
                      <td>
                        <div>
                          <p className="font-medium text-foreground">{item.etudiant.nom} {item.etudiant.prenom}</p>
                          <p className="text-xs text-muted-foreground font-mono">{item.etudiant.cne}</p>
                        </div>
                      </td>
                      <td className="text-right">
                        <span className={`badge-${
                          item.moyenne >= 16 ? 'success' :
                          item.moyenne >= 12 ? 'info' :
                          item.moyenne >= 10 ? 'warning' :
                          'destructive'
                        }`}>
                          {item.moyenne.toFixed(2)}/20
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {user.role !== 'ENSEIGNANT' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions Rapides</CardTitle>
            <CardDescription>Acces directs aux fonctionnalites principales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <QuickAction 
                icon={Users} 
                title="Ajouter un etudiant" 
                description="Inscrire un nouvel etudiant"
                href="/dashboard/etudiants"
              />
              <QuickAction 
                icon={BookOpen} 
                title="Gerer les modules" 
                description="Configurer les cours"
                href="/dashboard/modules"
              />
              <QuickAction 
                icon={GraduationCap} 
                title="Promotions" 
                description="Voir les classes"
                href="/dashboard/promotions"
              />
              <QuickAction 
                icon={TrendingUp} 
                title="Statistiques" 
                description="Analyser les resultats"
                href="/dashboard/statistiques"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
