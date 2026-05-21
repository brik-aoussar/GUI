'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  promotions, 
  getClassement,
  getTauxReussite,
  getEtudiantsByPromotion,
} from '@/lib/mock-data'
import { 
  BarChart3, 
  Download,
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  AlertTriangle,
  GraduationCap,
  ArrowUpRight,
  FileText,
  Filter,
} from 'lucide-react'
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
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'

function MetricCard({ 
  title, 
  value, 
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  variant = 'default'
}: { 
  title: string
  value: string | number
  subtitle?: string
  icon: React.ElementType
  trend?: 'up' | 'down'
  trendValue?: string
  variant?: 'default' | 'success' | 'warning' | 'destructive'
}) {
  const iconColors = {
    default: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    destructive: 'bg-destructive/10 text-destructive',
  }

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-5">
        <Icon className="w-full h-full" />
      </div>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 rounded-xl ${iconColors[variant]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {trend && trendValue && (
          <div className={`flex items-center gap-1 mt-3 text-sm ${
            trend === 'up' ? 'text-success' : 'text-destructive'
          }`}>
            {trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="font-medium">{trendValue}</span>
            <span className="text-muted-foreground">vs semestre precedent</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function StatistiquesPage() {
  const { user } = useAuth()
  const [selectedPromotion, setSelectedPromotion] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('overview')

  if (!user) return null

  // Filter promotions based on role
  const availablePromotions = user.role === 'RESPONSABLE_FILIERE' && user.filiereId
    ? promotions.filter(p => p.filiereId === user.filiereId)
    : promotions

  // Calculate statistics
  const promoStats = availablePromotions.map(p => {
    const classement = getClassement(p.id)
    const tauxReussite = getTauxReussite(p.id)
    const etudiants = getEtudiantsByPromotion(p.id)
    const moyennes = classement.map(c => c.moyenne)
    const moyenneGenerale = moyennes.length > 0 
      ? moyennes.reduce((a, b) => a + b, 0) / moyennes.length 
      : 0
    
    return {
      id: p.id,
      name: p.intitule.replace(' Annee', ''),
      shortName: p.intitule.split(' ')[0] + ' ' + (p.intitule.match(/\d/)?.[0] || ''),
      effectif: etudiants.length,
      tauxReussite,
      moyenneGenerale: Math.round(moyenneGenerale * 100) / 100,
      excellents: classement.filter(c => c.moyenne >= 16).length,
      bons: classement.filter(c => c.moyenne >= 12 && c.moyenne < 16).length,
      passables: classement.filter(c => c.moyenne >= 10 && c.moyenne < 12).length,
      echecs: classement.filter(c => c.moyenne < 10).length,
      meilleurEtudiant: classement[0],
    }
  })

  // Totals
  const totalEtudiants = promoStats.reduce((acc, p) => acc + p.effectif, 0)
  const totalReussite = promoStats.reduce((acc, p) => acc + p.effectif * p.tauxReussite / 100, 0)
  const tauxGlobal = totalEtudiants > 0 ? Math.round((totalReussite / totalEtudiants) * 100) : 0
  const totalEchecs = promoStats.reduce((acc, p) => acc + p.echecs, 0)
  const moyenneGlobale = promoStats.length > 0 && totalEtudiants > 0
    ? Math.round((promoStats.reduce((acc, p) => acc + p.moyenneGenerale * p.effectif, 0) / totalEtudiants) * 100) / 100
    : 0

  // Chart data
  const repartitionData = [
    { name: 'Excellents (≥16)', value: promoStats.reduce((a, p) => a + p.excellents, 0), color: 'var(--chart-2)' },
    { name: 'Bons (12-16)', value: promoStats.reduce((a, p) => a + p.bons, 0), color: 'var(--chart-1)' },
    { name: 'Passables (10-12)', value: promoStats.reduce((a, p) => a + p.passables, 0), color: 'var(--chart-3)' },
    { name: 'Echecs (<10)', value: promoStats.reduce((a, p) => a + p.echecs, 0), color: 'var(--chart-5)' },
  ]

  const performanceData = promoStats.map(p => ({
    name: p.shortName,
    reussite: p.tauxReussite,
    moyenne: p.moyenneGenerale,
    effectif: p.effectif,
  }))

  const evolutionData = [
    { mois: 'Sept', reussite: 65, moyenne: 11.2 },
    { mois: 'Oct', reussite: 70, moyenne: 12.1 },
    { mois: 'Nov', reussite: 72, moyenne: 12.5 },
    { mois: 'Dec', reussite: 75, moyenne: 12.8 },
    { mois: 'Jan', reussite: 78, moyenne: 13.2 },
    { mois: 'Fev', reussite: tauxGlobal, moyenne: moyenneGlobale || 13.5 },
  ]

  const radarData = [
    { subject: 'Reussite', A: tauxGlobal, fullMark: 100 },
    { subject: 'Moyenne', A: (moyenneGlobale / 20) * 100, fullMark: 100 },
    { subject: 'Excellents', A: (promoStats.reduce((a, p) => a + p.excellents, 0) / totalEtudiants) * 100, fullMark: 100 },
    { subject: 'Assiduite', A: 85, fullMark: 100 },
    { subject: 'Participation', A: 78, fullMark: 100 },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="page-title flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              Statistiques et Rapports
            </h1>
            <p className="page-description mt-1">
              Analyse des performances academiques
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={selectedPromotion} onValueChange={setSelectedPromotion}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filtrer" />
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
            <Button variant="outline" size="default">
              <FileText className="h-4 w-4 mr-2" />
              Generer rapport
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Exporter PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          title="Total Etudiants" 
          value={totalEtudiants}
          subtitle={`${availablePromotions.length} promotions actives`}
          icon={Users}
          trend="up"
          trendValue="+8%"
        />
        <MetricCard 
          title="Taux de Reussite" 
          value={`${tauxGlobal}%`}
          subtitle="Moyenne >= 10/20"
          icon={TrendingUp}
          variant="success"
          trend="up"
          trendValue="+5%"
        />
        <MetricCard 
          title="Moyenne Generale" 
          value={`${moyenneGlobale}/20`}
          subtitle="Toutes promotions confondues"
          icon={Award}
          trend="up"
          trendValue="+0.8"
        />
        <MetricCard 
          title="En Difficulte" 
          value={totalEchecs}
          subtitle={`${totalEtudiants > 0 ? Math.round((totalEchecs / totalEtudiants) * 100) : 0}% du total`}
          icon={AlertTriangle}
          variant={totalEchecs > 0 ? 'warning' : 'default'}
          trend="down"
          trendValue="-3"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
          <TabsTrigger value="evolution">Evolution</TabsTrigger>
          <TabsTrigger value="details">Par promotion</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bar Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Performance par Promotion</CardTitle>
                <CardDescription>Taux de reussite et moyenne generale</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                      <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderRadius: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="reussite" fill="var(--chart-1)" name="Taux reussite (%)" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="moyenne" fill="var(--chart-2)" name="Moyenne (/20)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Repartition des Resultats</CardTitle>
                <CardDescription>Par categorie de mention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={repartitionData}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={95}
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
                      />
                      <Legend 
                        verticalAlign="bottom"
                        formatter={(value) => (
                          <span className="text-xs text-muted-foreground">{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Indicateurs de Performance</CardTitle>
              <CardDescription>Vue synthetique des metriques cles</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] max-w-md mx-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} />
                    <Radar name="Performance" dataKey="A" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.3} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evolution" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Evolution sur le Semestre</CardTitle>
              <CardDescription>Progression du taux de reussite et de la moyenne</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolutionData}>
                    <defs>
                      <linearGradient id="colorReussite" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorMoyenne" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="mois" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                    <YAxis yAxisId="left" domain={[0, 100]} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" domain={[10, 16]} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                      }}
                    />
                    <Legend />
                    <Area 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="reussite" 
                      stroke="var(--chart-1)" 
                      fill="url(#colorReussite)" 
                      strokeWidth={2}
                      name="Taux reussite (%)"
                    />
                    <Area 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="moyenne" 
                      stroke="var(--chart-2)" 
                      fill="url(#colorMoyenne)" 
                      strokeWidth={2}
                      name="Moyenne (/20)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="mt-6">
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Detail par Promotion
                  </CardTitle>
                  <CardDescription>Statistiques detaillees pour chaque promotion</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Promotion</th>
                      <th className="text-center">Effectif</th>
                      <th className="text-center">Taux Reussite</th>
                      <th className="text-center">Moyenne</th>
                      <th className="text-center">Excellents</th>
                      <th className="text-center">Bons</th>
                      <th className="text-center">Passables</th>
                      <th className="text-center">Echecs</th>
                      <th>Meilleur Etudiant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoStats.map((stat) => (
                      <tr key={stat.id}>
                        <td className="font-medium text-foreground">{stat.name}</td>
                        <td className="text-center">
                          <Badge variant="secondary" className="font-mono">{stat.effectif}</Badge>
                        </td>
                        <td className="text-center">
                          <span className={`badge-${
                            stat.tauxReussite >= 80 ? 'success' :
                            stat.tauxReussite >= 60 ? 'info' :
                            stat.tauxReussite >= 40 ? 'warning' : 'destructive'
                          }`}>
                            {stat.tauxReussite}%
                          </span>
                        </td>
                        <td className="text-center">
                          <span className={`badge-${
                            stat.moyenneGenerale >= 14 ? 'success' :
                            stat.moyenneGenerale >= 12 ? 'info' :
                            stat.moyenneGenerale >= 10 ? 'warning' : 'destructive'
                          }`}>
                            {stat.moyenneGenerale}/20
                          </span>
                        </td>
                        <td className="text-center font-semibold text-success">{stat.excellents}</td>
                        <td className="text-center font-semibold text-primary">{stat.bons}</td>
                        <td className="text-center font-semibold text-warning">{stat.passables}</td>
                        <td className="text-center font-semibold text-destructive">{stat.echecs}</td>
                        <td>
                          {stat.meilleurEtudiant ? (
                            <div className="flex items-center gap-2">
                              <Award className="h-4 w-4 text-warning" />
                              <span className="font-medium text-foreground">
                                {stat.meilleurEtudiant.etudiant.nom} {stat.meilleurEtudiant.etudiant.prenom}
                              </span>
                              <span className="badge-success text-xs">
                                {stat.meilleurEtudiant.moyenne.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">--</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
