import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Sparkles, 
  Users, 
  BookOpen, 
  Calendar,
  TrendingUp,
  Award,
  Clock,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: lessonPlans = [] } = useQuery({
    queryKey: ['lessonPlans'],
    queryFn: () => base44.entities.LessonPlan.list('-created_date'),
  });

  const { data: resources = [] } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.EducationalResource.list(),
  });

  const { data: trainings = [] } = useQuery({
    queryKey: ['trainings'],
    queryFn: () => base44.entities.TeacherTraining.list(),
  });

  const completedTrainings = trainings.filter(t => t.completado).length;
  const activeStudents = students.filter(s => s.estado === "Activo").length;
  const completedLessons = lessonPlans.filter(l => l.estado === "Completada").length;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Bienvenido a AulaCopilot
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Tu asistente inteligente para la educación del siglo XXI
          </p>
        </div>
        <Link to={createPageUrl("GenerarClase")}>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg">
            <Sparkles className="w-5 h-5 mr-2" />
            Generar Clase con IA
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Estudiantes Activos
              </CardTitle>
              <Users className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{activeStudents}</div>
            <p className="text-xs opacity-80">de {students.length} totales</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Clases Planificadas
              </CardTitle>
              <Calendar className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{lessonPlans.length}</div>
            <p className="text-xs opacity-80">{completedLessons} completadas</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Recursos Disponibles
              </CardTitle>
              <BookOpen className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{resources.length}</div>
            <p className="text-xs opacity-80">materiales educativos</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Formación Completada
              </CardTitle>
              <Award className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{completedTrainings}</div>
            <p className="text-xs opacity-80">cursos finalizados</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Lessons */}
        <Card className="lg:col-span-2 border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Clases Recientes
              </CardTitle>
              <Link to={createPageUrl("MisClases")}>
                <Button variant="ghost" size="sm" className="dark:hover:bg-slate-700 dark:text-slate-300">
                  Ver todas <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {lessonPlans.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 mb-4">
                  Aún no tienes clases planificadas
                </p>
                <Link to={createPageUrl("GenerarClase")}>
                  <Button variant="outline" className="dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Crear primera clase
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {lessonPlans.slice(0, 5).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                        {lesson.titulo}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {lesson.materia}
                        </span>
                        <span>•</span>
                        <span>{lesson.nivel}</span>
                        {lesson.generada_con_ia && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                              <Sparkles className="w-3 h-3" />
                              IA
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        lesson.estado === 'Completada' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        lesson.estado === 'En Progreso' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                        lesson.estado === 'Planificada' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                        'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {lesson.estado}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <Link to={createPageUrl("GenerarClase")} className="block">
              <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-xl hover:shadow-md transition-all border border-blue-100 dark:border-blue-900/50 cursor-pointer">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Generar Clase
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Crea un plan de clase personalizado con IA
                </p>
              </div>
            </Link>

            <Link to={createPageUrl("Estudiantes")} className="block">
              <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-xl hover:shadow-md transition-all border border-green-100 dark:border-green-900/50 cursor-pointer">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Gestionar Estudiantes
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Ver y actualizar el progreso de tus estudiantes
                </p>
              </div>
            </Link>

            <Link to={createPageUrl("Recursos")} className="block">
              <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 rounded-xl hover:shadow-md transition-all border border-orange-100 dark:border-orange-900/50 cursor-pointer">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-600 to-amber-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Explorar Recursos
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Accede a materiales educativos organizados
                </p>
              </div>
            </Link>

            <Link to={createPageUrl("FormacionDocente")} className="block">
              <div className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/30 rounded-xl hover:shadow-md transition-all border border-indigo-100 dark:border-indigo-900/50 cursor-pointer">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Formación Continua
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Recursos para tu desarrollo profesional
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}