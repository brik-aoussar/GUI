'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GraduationCap, Loader2, AlertCircle, User, Lock, Shield, BookOpen, Users, BarChart } from 'lucide-react'

const features = [
  {
    icon: <Users className="w-5 h-5" />,
    title: 'Gestion des Etudiants',
    description: 'Inscriptions, promotions et suivi academique'
  },
  {
    icon: <BookOpen className="w-5 h-5" />,
    title: 'Modules & Notes',
    description: 'Saisie et validation des notes par module'
  },
  {
    icon: <BarChart className="w-5 h-5" />,
    title: 'Statistiques',
    description: 'Tableaux de bord et rapports detailles'
  },
]

const demoAccounts = [
  { role: 'Responsable Planning', login: 'resp.planning', icon: <Shield className="w-4 h-4" />, color: 'bg-primary/10 text-primary' },
  { role: 'Responsable Filiere', login: 'resp.gi', icon: <GraduationCap className="w-4 h-4" />, color: 'bg-accent/10 text-accent' },
  { role: 'Enseignant Java', login: 'prof.java', icon: <BookOpen className="w-4 h-4" />, color: 'bg-warning/10 text-warning' },
  { role: 'Enseignant Web', login: 'prof.web', icon: <BookOpen className="w-4 h-4" />, color: 'bg-info/10 text-info' },
]

export function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, isLoading, user, isInitialized } = useAuth()
  const router = useRouter()

  // Redirect if already logged in
  if (isInitialized && user) {
    router.push('/dashboard')
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
          <p className="text-muted-foreground">Redirection vers le tableau de bord...</p>
        </div>
      </div>
    )
  }

  // Show loading while checking auth state
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!username || !password) {
      setError('Veuillez remplir tous les champs')
      return
    }

    const success = await login(username, password)
    if (success) {
      router.push('/dashboard')
    } else {
      setError('Identifiants invalides. Verifiez votre login et mot de passe.')
    }
  }

  const handleQuickLogin = (loginName: string) => {
    setUsername(loginName)
    setPassword('password')
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full border-[40px] border-white/20" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full border-[60px] border-white/10" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full border-[30px] border-white/15" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Gestion Scolaire</h1>
              <p className="text-sm text-white/60">Ecole Superieure</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight text-balance">
              Systeme de Gestion des Notes Academiques
            </h2>
            <p className="mt-4 text-lg text-white/70 max-w-md text-pretty">
              Plateforme complete pour la gestion des etudiants, des modules et du suivi academique.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-medium text-white">{feature.title}</h3>
                  <p className="text-sm text-white/60">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-sm text-white/50">
            Projet de Fin d&apos;Annee 2024-2025
          </p>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
              <GraduationCap className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Gestion Scolaire</h1>
            <p className="text-muted-foreground mt-1">Systeme de gestion des notes</p>
          </div>

          <div className="hidden lg:block">
            <h2 className="text-2xl font-bold text-foreground">Bienvenue</h2>
            <p className="text-muted-foreground mt-1">Connectez-vous pour acceder a votre espace</p>
          </div>

          <Card className="border-border/50 shadow-xl shadow-black/5">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-xl lg:hidden text-center">Connexion</CardTitle>
              <CardDescription className="lg:hidden text-center">
                Entrez vos identifiants pour continuer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Connexion</TabsTrigger>
                  <TabsTrigger value="demo">Demo</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login" className="space-y-4">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-sm font-medium">Identifiant</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="username"
                          type="text"
                          placeholder="Votre identifiant"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="pl-10 h-11"
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-medium">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          placeholder="Votre mot de passe"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 h-11"
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full h-11 text-base font-medium" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Connexion en cours...
                        </>
                      ) : (
                        'Se connecter'
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="demo" className="space-y-4">
                  <p className="text-sm text-muted-foreground text-center mb-4">
                    Selectionnez un compte de demonstration
                  </p>
                  <div className="grid gap-3">
                    {demoAccounts.map((account, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleQuickLogin(account.login)}
                        className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/50 transition-all text-left group"
                      >
                        <div className={`w-10 h-10 rounded-lg ${account.color} flex items-center justify-center shrink-0`}>
                          {account.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{account.role}</p>
                          <p className="text-xs text-muted-foreground font-mono">{account.login}</p>
                        </div>
                        <div className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          Cliquer pour selectionner
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground text-center">
                      Mot de passe pour tous les comptes : <code className="px-1 py-0.5 rounded bg-muted font-mono">password</code>
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            En vous connectant, vous acceptez nos conditions d&apos;utilisation
          </p>
        </div>
      </div>
    </div>
  )
}
