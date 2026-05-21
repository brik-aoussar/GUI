'use client'

import { useState, ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  GraduationCap,
  Users,
  BookOpen,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home,
  ClipboardList,
  Bell,
  Search,
  HelpCircle,
  Moon,
  Sun,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: ReactNode
  roles: string[]
  badge?: string
}

const navItems: NavItem[] = [
  { 
    label: 'Tableau de bord', 
    href: '/dashboard', 
    icon: <Home className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING', 'RESPONSABLE_FILIERE', 'ENSEIGNANT'] 
  },
  { 
    label: 'Etudiants', 
    href: '/dashboard/etudiants', 
    icon: <Users className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING', 'RESPONSABLE_FILIERE'],
  },
  { 
    label: 'Promotions', 
    href: '/dashboard/promotions', 
    icon: <GraduationCap className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING'] 
  },
  { 
    label: 'Modules', 
    href: '/dashboard/modules', 
    icon: <BookOpen className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING', 'RESPONSABLE_FILIERE'] 
  },
  { 
    label: 'Saisie des Notes', 
    href: '/dashboard/notes', 
    icon: <ClipboardList className="w-5 h-5" />, 
    roles: ['ENSEIGNANT'],
    badge: 'Nouveau'
  },
  { 
    label: 'Resultats', 
    href: '/dashboard/resultats', 
    icon: <FileText className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING', 'RESPONSABLE_FILIERE'] 
  },
  { 
    label: 'Statistiques', 
    href: '/dashboard/statistiques', 
    icon: <BarChart3 className="w-5 h-5" />, 
    roles: ['ADMIN', 'RESPONSABLE_PLANNING', 'RESPONSABLE_FILIERE'] 
  },
]

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()

  if (!user) {
    return null
  }

  const filteredNavItems = navItems.filter(item => item.roles.includes(user.role))

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'Administrateur'
      case 'RESPONSABLE_PLANNING': return 'Resp. Planning'
      case 'RESPONSABLE_FILIERE': return 'Resp. Filiere'
      case 'ENSEIGNANT': return 'Enseignant'
      default: return role
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-destructive/20 text-destructive'
      case 'RESPONSABLE_PLANNING': return 'bg-primary/20 text-primary'
      case 'RESPONSABLE_FILIERE': return 'bg-accent/20 text-accent'
      case 'ENSEIGNANT': return 'bg-warning/20 text-warning'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-50 bg-sidebar text-sidebar-foreground transform transition-all duration-300 ease-in-out lg:translate-x-0 flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          sidebarCollapsed ? "lg:w-20" : "w-72"
        )}>
          {/* Logo */}
          <div className={cn(
            "flex items-center h-16 border-b border-sidebar-border shrink-0",
            sidebarCollapsed ? "px-4 justify-center" : "px-6 gap-3"
          )}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sidebar-primary to-sidebar-primary/70 flex items-center justify-center shadow-lg shadow-sidebar-primary/20">
              <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <h1 className="font-semibold text-sidebar-foreground truncate">Gestion Scolaire</h1>
                <p className="text-xs text-sidebar-foreground/50 truncate">Ecole Superieure</p>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-sidebar-foreground hover:bg-sidebar-accent shrink-0"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className={cn(
            "flex-1 py-4 space-y-1 overflow-y-auto",
            sidebarCollapsed ? "px-2" : "px-3"
          )}>
            <div className={cn(
              "text-xs font-medium text-sidebar-foreground/40 uppercase tracking-wider mb-3",
              sidebarCollapsed ? "text-center" : "px-3"
            )}>
              {sidebarCollapsed ? "Menu" : "Navigation"}
            </div>
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href
              
              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href} delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center justify-center w-12 h-12 mx-auto rounded-xl text-sm font-medium transition-all",
                          isActive 
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" 
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {item.icon}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="flex items-center gap-2">
                      {item.label}
                      {item.badge && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {item.badge}
                        </Badge>
                      )}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                    isActive 
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" 
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.icon}
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-sidebar-primary/20 text-sidebar-primary-foreground">
                      {item.badge}
                    </Badge>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4 opacity-50" />}
                </Link>
              )
            })}
          </nav>

          {/* Collapse toggle - desktop only */}
          <div className="hidden lg:block px-3 py-2 border-t border-sidebar-border">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent",
                sidebarCollapsed && "justify-center"
              )}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? (
                <PanelLeft className="w-4 h-4" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4 mr-2" />
                  <span>Reduire</span>
                </>
              )}
            </Button>
          </div>

          {/* User info */}
          <div className={cn(
            "border-t border-sidebar-border shrink-0",
            sidebarCollapsed ? "p-2" : "p-4"
          )}>
            {sidebarCollapsed ? (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <div className="flex justify-center">
                    <Avatar className="h-10 w-10 ring-2 ring-sidebar-primary/20">
                      <AvatarFallback className="bg-gradient-to-br from-sidebar-primary to-sidebar-primary/70 text-sidebar-primary-foreground text-sm font-medium">
                        {user.prenom[0]}{user.nom[0]}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="font-medium">{user.prenom} {user.nom}</p>
                  <p className="text-xs text-muted-foreground">{getRoleLabel(user.role)}</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-sidebar-accent/30">
                <Avatar className="h-10 w-10 ring-2 ring-sidebar-primary/20">
                  <AvatarFallback className="bg-gradient-to-br from-sidebar-primary to-sidebar-primary/70 text-sidebar-primary-foreground text-sm font-medium">
                    {user.prenom[0]}{user.nom[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {user.prenom} {user.nom}
                  </p>
                  <p className={cn(
                    "text-xs px-1.5 py-0.5 rounded-md inline-block mt-0.5",
                    getRoleBadgeColor(user.role)
                  )}>
                    {getRoleLabel(user.role)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main content */}
        <div className={cn(
          "transition-all duration-300",
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        )}>
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex items-center gap-4 h-16 px-4 md:px-6 bg-background/80 backdrop-blur-md border-b border-border">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>

            {/* Breadcrumb / Page Title */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Tableau de bord</span>
              {pathname !== '/dashboard' && (
                <>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                  <span className="font-medium text-foreground">
                    {navItems.find(item => item.href === pathname)?.label || 'Page'}
                  </span>
                </>
              )}
            </div>

            <div className="flex-1" />

            {/* Search */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 text-muted-foreground text-sm">
              <Search className="w-4 h-4" />
              <span>Rechercher...</span>
              <kbd className="ml-2 px-1.5 py-0.5 rounded bg-background text-xs border border-border">
                ⌘K
              </kbd>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-muted-foreground">
                    <Bell className="w-5 h-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-muted-foreground">
                    <HelpCircle className="w-5 h-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Aide</TooltipContent>
              </Tooltip>

              <div className="w-px h-6 bg-border mx-2" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 pl-2 pr-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-xs font-medium">
                        {user.prenom[0]}{user.nom[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline-block text-sm font-medium">
                      {user.prenom}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user.prenom} {user.nom}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Parametres
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Moon className="mr-2 h-4 w-4" />
                    Mode sombre
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Deconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page content */}
          <main className="p-4 md:p-6 lg:p-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-border px-4 md:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <p>2024-2025 - Systeme de Gestion des Notes</p>
              <p>Projet de Fin d&apos;Annee - Ecole Superieure</p>
            </div>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  )
}
