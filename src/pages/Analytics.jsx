import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown,
  Users, 
  BookOpen, 
  AlertCircle,
  CheckCircle,
  Brain,
  Target,
  BarChart3
} from "lucide-react";
import ProgressChart from "../components/analytics/ProgressChart";
import SubjectPerformanceChart from "../components/analytics/SubjectPerformanceChart";
import TutorUsageChart from "../components/analytics/TutorUsageChart";

export default function Analytics() {
  const [filterNivel, setFilterNivel] = useState("Todos");
  const [filterMateria, setFilterMateria] = useState("Todas");

  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: lessonPlans = [] } = useQuery({
    queryKey: ['lessonPlans'],
    queryFn: () => base44.entities.LessonPlan.list(),
  });

  const { data: tutorSessions = [] } = useQuery({
    queryKey: ['tutorSessions'],
    queryFn: () => base44.entities.TutorSession.list(),
  });

  const { data: resources = [] } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.EducationalResource.list(),
  });

  // Filtrar estudiantes
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const nivelMatch = filterNivel === "Todos" || student.nivel === filterNivel;
      const materiaMatch = filterMateria === "Todas" || student.materia === filterMateria;
      return nivelMatch && materiaMatch;
    });
  }, [students, filterNivel, filterMateria]);

  // Estadísticas generales
  const stats = useMemo(() => {
    const activeStudents = filteredStudents.filter(s => s.estado === "Activo").length;
    const avgProgress = filteredStudents.length > 0 
      ? filteredStudents.reduce((sum, s) => sum + (s.progreso || 0), 0) / filteredStudents.length 
      : 0;
    const avgAttendance = filteredStudents.length > 0
      ? filteredStudents.reduce((sum, s) => sum + (s.asistencia || 0), 0) / filteredStudents.length
      : 0;
    const struggling = filteredStudents.filter(s => (s.progreso || 0) < 50).length;

    return { activeStudents, avgProgress, avgAttendance, struggling };
  }, [filteredStudents]);

  // Datos para gráfico de progreso individual
  const progressData = useMemo(() => {
    return filteredStudents.slice(0, 10).map(student => ({
      nombre: student.nombre_completo.split(' ')[0],
      progreso: student.progreso || 0,
      asistencia: student.asistencia || 0
    }));
  }, [filteredStudents]);

  // Rendimiento por materia
  const subjectPerformance = useMemo(() => {
    const materiaMap = {};
    
    filteredStudents.forEach(student => {
      if (student.materia) {
        if (!materiaMap[student.materia]) {
          materiaMap[student.materia] = { total: 0, count: 0 };
        }
        materiaMap[student.materia].total += student.progreso || 0;
        materiaMap[student.materia].count += 1;
      }
    });

    return Object.entries(materiaMap).map(([materia, data]) => ({
      materia,
      promedio: Math.round(data.total / data.count)
    })).sort((a, b) => a.promedio - b.promedio);
  }, [filteredStudents]);

  // Áreas problemáticas
  const problemAreas = useMemo(() => {
    const areas = subjectPerformance
      .filter(s => s.promedio < 60)
      .slice(0, 5);
    return areas;
  }, [subjectPerformance]);

  // Uso del tutor IA
  const tutorUsage = useMemo(() => {
    const tipos = {
      "Pregunta": 0,
      "Explicación": 0,
      "Ejercicio": 0,
      "Retroalimentación": 0
    };

    tutorSessions.forEach(session => {
      if (tipos.hasOwnProperty(session.tipo_consulta)) {
        tipos[session.tipo_consulta]++;
      }
    });

    return Object.entries(tipos).map(([name, value]) => ({ name, value }));
  }, [tutorSessions]);

  // Efectividad de recursos
  const resourceEffectiveness = useMemo(() => {
    const compartidos = resources.filter(r => r.compartido).length;
    const total = resources.length;
    const porcentaje = total > 0 ? Math.round((compartidos / total) * 100) : 0;

    return { compartidos, total, porcentaje };
  }, [resources]);

  // Materias únicas
  const materias = useMemo(() => {
    const uniqueMaterias = [...new Set(students.map(s => s.materia).filter(Boolean))];
    return uniqueMaterias;
  }, [students]);

  // Top performing students
  const topStudents = useMemo(() => {
    return [...filteredStudents]
      .sort((a, b) => (b.progreso || 0) - (a.progreso || 0))
      .slice(0, 5);
  }, [filteredStudents]);

  // Students needing attention
  const needAttention = useMemo(() => {
    return [...filteredStudents]
      .filter(s => (s.progreso || 0) < 50 || (s.asistencia || 0) < 70)
      .slice(0, 5);
  }, [filteredStudents]);

  if (loadingStudents) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2 flex items-center gap-3">
          <BarChart3 className="w-10 h-10 text-blue-600" />
          Análisis de Progreso
        </h1>
        <p className="text-slate-600 text-lg">
          Visualizaciones y métricas de rendimiento estudiantil
        </p>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-lg mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Select value={filterNivel} onValueChange={setFilterNivel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos los niveles</SelectItem>
                <SelectItem value="Primaria">Primaria</SelectItem>
                <SelectItem value="Secundaria">Secundaria</SelectItem>
                <SelectItem value="Superior">Superior</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterMateria} onValueChange={setFilterMateria}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todas">Todas las materias</SelectItem>
                {materias.map(materia => (
                  <SelectItem key={materia} value={materia}>{materia}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Estudiantes Activos</span>
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900">{stats.activeStudents}</div>
            <p className="text-xs text-slate-500 mt-1">de {filteredStudents.length} totales</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Progreso Promedio</span>
              <Target className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900">{Math.round(stats.avgProgress)}%</div>
            <div className="flex items-center gap-1 mt-1">
              {stats.avgProgress >= 70 ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className="text-xs text-slate-500">
                {stats.avgProgress >= 70 ? 'Buen rendimiento' : 'Requiere atención'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Asistencia Promedio</span>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900">{Math.round(stats.avgAttendance)}%</div>
            <p className="text-xs text-slate-500 mt-1">última actualización</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Necesitan Apoyo</span>
              <AlertCircle className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-3xl font-bold text-slate-900">{stats.struggling}</div>
            <p className="text-xs text-slate-500 mt-1">progreso menor al 50%</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Progreso y Asistencia Individual
            </CardTitle>
          </CardHeader>
          <CardContent>
            {progressData.length > 0 ? (
              <ProgressChart data={progressData} />
            ) : (
              <div className="text-center py-12 text-slate-500">
                No hay datos suficientes para mostrar
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Rendimiento por Materia
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subjectPerformance.length > 0 ? (
              <SubjectPerformanceChart data={subjectPerformance} />
            ) : (
              <div className="text-center py-12 text-slate-500">
                No hay datos suficientes para mostrar
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Uso del Tutor IA
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tutorSessions.length > 0 ? (
              <TutorUsageChart data={tutorUsage} />
            ) : (
              <div className="text-center py-12 text-slate-500">
                No hay consultas registradas
              </div>
            )}
            <div className="mt-4 text-center">
              <p className="text-2xl font-bold text-slate-900">{tutorSessions.length}</p>
              <p className="text-sm text-slate-600">consultas totales</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Áreas Problemáticas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {problemAreas.length > 0 ? (
              <div className="space-y-3">
                {problemAreas.map((area, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">{area.materia}</p>
                      <p className="text-xs text-slate-600">Requiere atención</p>
                    </div>
                    <Badge className="bg-orange-100 text-orange-700">
                      {area.promedio}%
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <p>No hay áreas problemáticas</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-600" />
              Efectividad de Recursos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-slate-900 mb-2">
                {resourceEffectiveness.porcentaje}%
              </div>
              <p className="text-sm text-slate-600">recursos compartidos</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-600">Total de recursos</span>
                <span className="font-semibold text-slate-900">{resourceEffectiveness.total}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-slate-600">Compartidos</span>
                <span className="font-semibold text-green-700">{resourceEffectiveness.compartidos}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-slate-600">Clases generadas IA</span>
                <span className="font-semibold text-blue-700">
                  {lessonPlans.filter(l => l.generada_con_ia).length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Lists */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Mejores Desempeños
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topStudents.length > 0 ? (
              <div className="space-y-3">
                {topStudents.map((student, idx) => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{student.nombre_completo}</p>
                        <p className="text-xs text-slate-600">{student.materia || 'Sin materia'}</p>
                      </div>
                    </div>
                    <Badge className="bg-green-600 text-white">
                      {student.progreso || 0}%
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                No hay estudiantes registrados
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              Necesitan Atención
            </CardTitle>
          </CardHeader>
          <CardContent>
            {needAttention.length > 0 ? (
              <div className="space-y-3">
                {needAttention.map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">{student.nombre_completo}</p>
                      <p className="text-xs text-slate-600">{student.materia || 'Sin materia'}</p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-red-100 text-red-700 mb-1">
                        {student.progreso || 0}%
                      </Badge>
                      {(student.asistencia || 0) < 70 && (
                        <p className="text-xs text-red-600">Baja asistencia</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <p>Todos los estudiantes van bien</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}