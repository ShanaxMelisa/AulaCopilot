import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Sparkles, 
  Users, 
  BookOpen, 
  Calendar,
  TrendingUp,
  Award,
  ArrowRight,
  AlertCircle,
  Brain,
  Target,
  FileText,
  Route
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import StudentNotesDialog from "../components/StudentNotesDialog";

export default function Dashboard() {
  const navigate = useNavigate();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showNotesDialog, setShowNotesDialog] = useState(false);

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

  const { data: aiInsights = [] } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: () => base44.entities.AIInsight.list('-created_date'),
  });

  const { data: learningPaths = [] } = useQuery({
    queryKey: ['learningPaths'],
    queryFn: () => base44.entities.LearningPath.list('-created_date'),
  });

  const completedTrainings = trainings.filter(t => t.completado).length;
  const activeStudents = students.filter(s => s.estado === "Activo").length;
  const completedLessons = lessonPlans.filter(l => l.estado === "Completada").length;

  // Estudiantes que requieren atención inmediata
  const studentsNeedingAttention = students
    .filter(s => (s.progreso || 0) < 50 || (s.asistencia || 0) < 70)
    .slice(0, 5);

  // Insights críticos recientes
  const criticalInsights = aiInsights
    .filter(i => i.nivel_riesgo === "Crítico" || i.nivel_riesgo === "Alto")
    .slice(0, 3);

  // Estudiantes con rutas activas
  const studentsWithPaths = students
    .filter(s => learningPaths.some(p => p.estudiante_id === s.id && p.activa))
    .slice(0, 4);

  const openNotes = (student) => {
    setSelectedStudent(student);
    setShowNotesDialog(true);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Panel del Docente
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Vista general y acciones prioritarias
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

        <Card className="border-none shadow-lg bg-gradient-to-br from-red-500 to-red-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Requieren Atención
              </CardTitle>
              <AlertCircle className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{studentsNeedingAttention.length}</div>
            <p className="text-xs opacity-80">estudiantes en riesgo</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium opacity-90">
                Rutas Activas
              </CardTitle>
              <Route className="w-5 h-5 opacity-80" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">{learningPaths.filter(p => p.activa).length}</div>
            <p className="text-xs opacity-80">personalizadas con IA</p>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts Section */}
      {criticalInsights.length > 0 && (
        <Card className="border-none shadow-lg border-l-4 border-l-red-500 dark:bg-slate-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Brain className="w-6 h-6 text-red-600" />
                Alertas IA - Atención Inmediata
              </CardTitle>
              <Link to={createPageUrl("Analytics")}>
                <Button variant="ghost" size="sm" className="dark:text-slate-300">
                  Ver análisis completo <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalInsights.map((insight) => (
              <div 
                key={insight.id} 
                className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-900/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {insight.estudiante_nombre}
                      </h3>
                      <Badge className="bg-red-600 text-white text-xs">
                        {insight.nivel_riesgo}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                      {insight.prediccion?.substring(0, 150)}...
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <Target className="w-3 h-3" />
                      <span>Confianza: {insight.confianza_analisis}%</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(createPageUrl("Analytics"))}
                    className="dark:border-slate-600 dark:text-slate-300"
                  >
                    Ver detalles
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Students Needing Attention */}
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Atención Prioritaria
              </CardTitle>
              <Link to={createPageUrl("Estudiantes")}>
                <Button variant="ghost" size="sm" className="dark:text-slate-300">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {studentsNeedingAttention.length === 0 ? (
              <div className="text-center py-8">
                <Target className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Todos los estudiantes van bien
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {studentsNeedingAttention.map((student) => (
                  <div
                    key={student.id}
                    className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                          {student.nombre_completo}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {student.materia || 'Sin materia'}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openNotes(student)}
                        className="h-7 px-2 dark:text-slate-300"
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 dark:text-slate-400">Progreso</span>
                        <span className="font-medium dark:text-slate-300">{student.progreso || 0}%</span>
                      </div>
                      <Progress value={student.progreso || 0} className="h-1.5" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Learning Paths Quick Access */}
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Route className="w-5 h-5 text-purple-600" />
                Rutas Activas
              </CardTitle>
              <Link to={createPageUrl("RutasAprendizaje")}>
                <Button variant="ghost" size="sm" className="dark:text-slate-300">
                  Ver todas <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {studentsWithPaths.length === 0 ? (
              <div className="text-center py-8">
                <Route className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">
                  No hay rutas activas aún
                </p>
                <Link to={createPageUrl("RutasAprendizaje")}>
                  <Button size="sm" variant="outline" className="dark:border-slate-600 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Crear ruta con IA
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {studentsWithPaths.map((student) => {
                  const path = learningPaths.find(p => p.estudiante_id === student.id && p.activa);
                  return (
                    <div
                      key={student.id}
                      className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                      onClick={() => navigate(createPageUrl("RutasAprendizaje"))}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                            {student.nombre_completo}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {path?.materia} • {path?.ritmo}
                          </p>
                        </div>
                        <Badge className="bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-xs">
                          {path?.estilo_aprendizaje}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 dark:text-slate-400">Progreso</span>
                        <span className="font-medium dark:text-slate-300">{student.progreso || 0}%</span>
                      </div>
                      <Progress value={student.progreso || 0} className="h-1.5" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader className="border-b border-slate-100 dark:border-slate-700">
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <Link to={createPageUrl("GenerarClase")} className="block">
              <div className="p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-lg hover:shadow-md transition-all border border-blue-100 dark:border-blue-900/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      Generar Clase
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Planifica con IA
                    </p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to={createPageUrl("Analytics")} className="block">
              <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg hover:shadow-md transition-all border border-purple-100 dark:border-purple-900/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      Análisis IA
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Insights predictivos
                    </p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to={createPageUrl("Estudiantes")} className="block">
              <div className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-lg hover:shadow-md transition-all border border-green-100 dark:border-green-900/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      Estudiantes
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Gestión y progreso
                    </p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to={createPageUrl("RutasAprendizaje")} className="block">
              <div className="p-3 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/30 rounded-lg hover:shadow-md transition-all border border-indigo-100 dark:border-indigo-900/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center">
                    <Route className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      Rutas de Aprendizaje
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Personalización
                    </p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to={createPageUrl("Recursos")} className="block">
              <div className="p-3 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 rounded-lg hover:shadow-md transition-all border border-orange-100 dark:border-orange-900/50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-600 to-amber-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      Recursos
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Material educativo
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Student Notes Dialog */}
      <StudentNotesDialog
        student={selectedStudent}
        isOpen={showNotesDialog}
        onClose={() => setShowNotesDialog(false)}
      />
    </div>
  );
}