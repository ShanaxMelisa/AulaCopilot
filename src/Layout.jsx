
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  LayoutDashboard, 
  Sparkles, 
  Users, 
  BookOpen, 
  GraduationCap, 
  FolderOpen,
  MessageCircle,
  Bot,
  BarChart3,
  LogOut,
  Menu,
  Moon,
  Sun,
  UsersRound,
  FileText,
  Target // Added Target icon
} from "lucide-react";
import NotificationBell from "../components/NotificationBell";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const navigationItems = [
  {
    title: "Panel de Control",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Análisis de Progreso",
    url: createPageUrl("Analytics"),
    icon: BarChart3,
  },
  {
    title: "Rutas de Aprendizaje",
    url: createPageUrl("RutasAprendizaje"),
    icon: Users,
  },
  {
    title: "Tutor IA",
    url: createPageUrl("TutorIA"),
    icon: Bot,
  },
  {
    title: "Generar Clase con IA",
    url: createPageUrl("GenerarClase"),
    icon: Sparkles,
  },
  {
    title: "Generar Evaluación con IA",
    url: createPageUrl("GenerarEvaluacion"),
    icon: FileText,
  },
  {
    title: "Retroalimentación IA", // New item
    url: createPageUrl("RetroalimentacionIA"),
    icon: MessageCircle,
  },
  {
    title: "Actividades Diferenciadas", // New item
    url: createPageUrl("ActividadesDiferenciadas"),
    icon: Target,
  },
  {
    title: "Mis Clases",
    url: createPageUrl("MisClases"),
    icon: FolderOpen,
  },
  {
    title: "Estudiantes",
    url: createPageUrl("Estudiantes"),
    icon: Users,
  },
  {
    title: "Recursos Educativos",
    url: createPageUrl("Recursos"),
    icon: BookOpen,
  },
  {
    title: "Grupos de Trabajo",
    url: createPageUrl("GruposTrabajo"),
    icon: UsersRound,
  },
  {
    title: "Foros de Discusión",
    url: createPageUrl("Foros"),
    icon: MessageCircle,
  },
  {
    title: "Formación Docente",
    url: createPageUrl("FormacionDocente"),
    icon: GraduationCap,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);
  const [darkMode, setDarkMode] = React.useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('darkMode');
      return saved === 'true';
    }
    return false;
  });

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900 transition-colors duration-300">
        <Sidebar className="border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-300">
          <SidebarHeader className="border-b border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-slate-100 text-lg">AulaCopilot</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Potenciado con IA</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-3 py-2">
                Navegación
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => {
                    const isActive = location.pathname === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-400 transition-all duration-200 rounded-xl mb-1 ${
                            isActive ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-md' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-4">
              <SidebarGroupContent>
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-xl p-4 mx-3 border border-blue-100 dark:border-blue-900/50">
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-2">🤝 Colaboración</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Trabaja en equipo con otros docentes
                  </p>
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <Button
              onClick={toggleDarkMode}
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span className="text-sm">Modo Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span className="text-sm">Modo Oscuro</span>
                </>
              )}
            </Button>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {user?.full_name?.charAt(0) || 'M'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-slate-100 text-sm truncate">
                    {user?.full_name || 'Maribel Morilla'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Docente</p>
                </div>
              </div>
              <button
                onClick={() => base44.auth.logout()}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 transition-colors duration-300">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors lg:hidden">
                  <Menu className="w-5 h-5 dark:text-slate-300" />
                </SidebarTrigger>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100 lg:hidden">AulaCopilot</h1>
              </div>
              <NotificationBell user={user} />
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
