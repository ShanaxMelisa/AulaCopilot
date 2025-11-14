import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Bell, BookOpen, Users, Calendar, GraduationCap, Settings } from "lucide-react";
import { toast } from "sonner";
import { createPageUrl } from "@/utils";

export default function Notificaciones() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("todas");

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['allNotifications', user?.email],
    queryFn: () => base44.entities.Notification.filter({ docente_email: user?.email }, '-created_date'),
    enabled: !!user?.email,
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
    enabled: !!user,
  });

  const { data: lessonPlans = [] } = useQuery({
    queryKey: ['lessonPlans'],
    queryFn: () => base44.entities.LessonPlan.list('-created_date'),
    enabled: !!user,
  });

  const { data: resources = [] } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.EducationalResource.list('-created_date', 10),
    enabled: !!user,
  });

  const createNotificationMutation = useMutation({
    mutationFn: (data) => base44.entities.Notification.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => base44.entities.Notification.update(id, { leida: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allNotifications'] });
    },
  });

  // Generar notificaciones inteligentes
  const generateSmartNotifications = async () => {
    if (!user) return;

    // 1. Notificar sobre estudiantes con bajo rendimiento o asistencia
    const studentsNeedingAttention = students.filter(
      s => s.progreso < 50 || s.asistencia < 70
    );

    for (const student of studentsNeedingAttention) {
      await createNotificationMutation.mutateAsync({
        docente_email: user.email,
        tipo: "Estudiante",
        titulo: `Atención: ${student.nombre_completo}`,
        mensaje: `${student.nombre_completo} ${
          student.progreso < 50 ? `tiene un progreso del ${student.progreso}%` :
          `tiene una asistencia del ${student.asistencia}%`
        }. Considera dar seguimiento.`,
        prioridad: "Alta",
        link: createPageUrl("Estudiantes")
      });
    }

    // 2. Notificar sobre clases planificadas próximas
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const upcomingLessons = lessonPlans.filter(l => {
      if (!l.fecha_planificada) return false;
      const lessonDate = new Date(l.fecha_planificada);
      return lessonDate >= today && lessonDate <= nextWeek && l.estado !== "Completada";
    });

    for (const lesson of upcomingLessons) {
      await createNotificationMutation.mutateAsync({
        docente_email: user.email,
        tipo: "Clase",
        titulo: `Clase próxima: ${lesson.titulo}`,
        mensaje: `Tienes planificada la clase "${lesson.titulo}" de ${lesson.materia} para ${new Date(lesson.fecha_planificada).toLocaleDateString('es-ES')}`,
        prioridad: "Media",
        link: createPageUrl("MisClases")
      });
    }

    // 3. Notificar sobre recursos nuevos relevantes
    const recentResources = resources.filter(r => {
      const createdDate = new Date(r.created_date);
      const threeDaysAgo = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000);
      return createdDate >= threeDaysAgo && r.compartido && r.created_by !== user.email;
    });

    for (const resource of recentResources) {
      await createNotificationMutation.mutateAsync({
        docente_email: user.email,
        tipo: "Recurso",
        titulo: `Nuevo recurso: ${resource.titulo}`,
        mensaje: `${resource.autor_nombre} compartió "${resource.titulo}" sobre ${resource.materia} (${resource.nivel})`,
        prioridad: "Baja",
        link: createPageUrl("Recursos")
      });
    }

    toast.success('Notificaciones actualizadas');
  };

  const filterNotifications = (tipo) => {
    if (tipo === "todas") return notifications;
    return notifications.filter(n => n.tipo === tipo);
  };

  const unreadCount = notifications.filter(n => !n.leida).length;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Centro de Notificaciones
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Mantente al día con alertas inteligentes
          </p>
        </div>
        <Button
          onClick={generateSmartNotifications}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Settings className="w-4 h-4 mr-2" />
          Generar Notificaciones
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{notifications.length}</p>
              </div>
              <Bell className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Sin Leer</p>
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{unreadCount}</p>
              </div>
              <Bell className="w-12 h-12 text-orange-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Alta Prioridad</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {notifications.filter(n => n.prioridad === "Alta").length}
                </p>
              </div>
              <Bell className="w-12 h-12 text-red-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Esta Semana</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {notifications.filter(n => {
                    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                    return new Date(n.created_date) >= weekAgo;
                  }).length}
                </p>
              </div>
              <Bell className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6 dark:bg-slate-800">
          <TabsTrigger value="todas" className="dark:data-[state=active]:bg-slate-700">
            Todas ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="Recurso" className="dark:data-[state=active]:bg-slate-700">
            <BookOpen className="w-4 h-4 mr-2" />
            Recursos
          </TabsTrigger>
          <TabsTrigger value="Estudiante" className="dark:data-[state=active]:bg-slate-700">
            <Users className="w-4 h-4 mr-2" />
            Estudiantes
          </TabsTrigger>
          <TabsTrigger value="Clase" className="dark:data-[state=active]:bg-slate-700">
            <Calendar className="w-4 h-4 mr-2" />
            Clases
          </TabsTrigger>
        </TabsList>

        {["todas", "Recurso", "Estudiante", "Clase"].map(tipo => (
          <TabsContent key={tipo} value={tipo}>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : filterNotifications(tipo).length === 0 ? (
              <Card className="border-none shadow-lg dark:bg-slate-800">
                <CardContent className="p-12 text-center">
                  <Bell className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 text-lg">
                    No hay notificaciones de este tipo
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filterNotifications(tipo).map(notification => (
                  <Card 
                    key={notification.id} 
                    className={`border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer dark:bg-slate-800 ${
                      !notification.leida ? 'ring-2 ring-blue-500 dark:ring-blue-600' : ''
                    }`}
                    onClick={() => markAsReadMutation.mutate(notification.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                          notification.prioridad === "Alta" ? 'bg-red-100 dark:bg-red-900/30 text-red-500' :
                          notification.prioridad === "Media" ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-500' :
                          'bg-slate-100 dark:bg-slate-700 text-slate-500'
                        }`}>
                          {notification.tipo === "Recurso" && <BookOpen className="w-6 h-6" />}
                          {notification.tipo === "Estudiante" && <Users className="w-6 h-6" />}
                          {notification.tipo === "Clase" && <Calendar className="w-6 h-6" />}
                          {notification.tipo === "Formacion" && <GraduationCap className="w-6 h-6" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                              {notification.titulo}
                            </h3>
                            <div className="flex gap-2">
                              <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">
                                {notification.tipo}
                              </Badge>
                              {!notification.leida && (
                                <Badge className="bg-blue-500 text-white">Nuevo</Badge>
                              )}
                            </div>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 mb-3">
                            {notification.mensaje}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-500">
                              {new Date(notification.created_date).toLocaleString('es-ES')}
                            </span>
                            <Badge className={
                              notification.prioridad === "Alta" ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                              notification.prioridad === "Media" ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                              'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }>
                              {notification.prioridad}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}