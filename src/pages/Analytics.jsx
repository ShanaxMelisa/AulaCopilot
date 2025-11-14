
import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  AlertCircle,
  CheckCircle,
  Brain,
  Target,
  BarChart3,
  Loader2 } from
"lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ProgressChart from "../components/analytics/ProgressChart";
import SubjectPerformanceChart from "../components/analytics/SubjectPerformanceChart";
import TutorUsageChart from "../components/analytics/TutorUsageChart";
import AIInsightsPanel from "../components/analytics/AIInsightsPanel";

export default function Analytics() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filterNivel, setFilterNivel] = useState("Todos");
  const [filterMateria, setFilterMateria] = useState("Todas");
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: lessonPlans = [] } = useQuery({
    queryKey: ['lessonPlans'],
    queryFn: () => base44.entities.LessonPlan.list()
  });

  const { data: tutorSessions = [] } = useQuery({
    queryKey: ['tutorSessions'],
    queryFn: () => base44.entities.TutorSession.list()
  });

  const { data: resources = [] } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.EducationalResource.list()
  });

  const { data: aiInsights = [] } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: () => base44.entities.AIInsight.list('-created_date')
  });

  const createInsightMutation = useMutation({
    mutationFn: (data) => base44.entities.AIInsight.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aiInsights'] });
    }
  });

  // Filtrar estudiantes
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const nivelMatch = filterNivel === "Todos" || student.nivel === filterNivel;
      const materiaMatch = filterMateria === "Todas" || student.materia === filterMateria;
      return nivelMatch && materiaMatch;
    });
  }, [students, filterNivel, filterMateria]);

  // Estadísticas generales
  const stats = useMemo(() => {
    const activeStudents = filteredStudents.filter((s) => s.estado === "Activo").length;
    const avgProgress = filteredStudents.length > 0 ?
    filteredStudents.reduce((sum, s) => sum + (s.progreso || 0), 0) / filteredStudents.length :
    0;
    const avgAttendance = filteredStudents.length > 0 ?
    filteredStudents.reduce((sum, s) => sum + (s.asistencia || 0), 0) / filteredStudents.length :
    0;
    const struggling = filteredStudents.filter((s) => (s.progreso || 0) < 50).length;

    return { activeStudents, avgProgress, avgAttendance, struggling };
  }, [filteredStudents]);

  // Datos para gráfico de progreso individual
  const progressData = useMemo(() => {
    return filteredStudents.slice(0, 10).map((student) => ({
      nombre: student.nombre_completo.split(' ')[0],
      progreso: student.progreso || 0,
      asistencia: student.asistencia || 0
    }));
  }, [filteredStudents]);

  // Rendimiento por materia
  const subjectPerformance = useMemo(() => {
    const materiaMap = {};

    filteredStudents.forEach((student) => {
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
    const areas = subjectPerformance.
    filter((s) => s.promedio < 60).
    slice(0, 5);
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

    tutorSessions.forEach((session) => {
      if (tipos.hasOwnProperty(session.tipo_consulta)) {
        tipos[session.tipo_consulta]++;
      }
    });

    return Object.entries(tipos).map(([name, value]) => ({ name, value }));
  }, [tutorSessions]);

  // Efectividad de recursos
  const resourceEffectiveness = useMemo(() => {
    const compartidos = resources.filter((r) => r.compartido).length;
    const total = resources.length;
    const porcentaje = total > 0 ? Math.round(compartidos / total * 100) : 0;

    return { compartidos, total, porcentaje };
  }, [resources]);

  // Materias únicas
  const materias = useMemo(() => {
    const uniqueMaterias = [...new Set(students.map((s) => s.materia).filter(Boolean))];
    return uniqueMaterias;
  }, [students]);

  // Top performing students
  const topStudents = useMemo(() => {
    return [...filteredStudents].
    sort((a, b) => (b.progreso || 0) - (a.progreso || 0)).
    slice(0, 5);
  }, [filteredStudents]);

  // Students needing attention
  const needAttention = useMemo(() => {
    return [...filteredStudents].
    filter((s) => (s.progreso || 0) < 50 || (s.asistencia || 0) < 70).
    slice(0, 5);
  }, [filteredStudents]);

  const generateAIInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      if (needAttention.length === 0) {
        toast.info("No hay estudiantes que necesiten atención para generar insights.");
        setIsGeneratingInsights(false);
        return;
      }

      for (const student of needAttention) {
        const prompt = `Eres un experto en análisis educativo y psicopedagogía. Analiza el siguiente perfil de estudiante y proporciona un análisis profundo:

Estudiante: ${student.nombre_completo}
Progreso académico: ${student.progreso || 0}%
Asistencia: ${student.asistencia || 0}%
Estado: ${student.estado}
Materia: ${student.materia || "No especificada"}
Nivel: ${student.nivel}
Notas del docente: ${student.notas || "Sin notas"}

Realiza un análisis completo que incluya:
1. Nivel de riesgo de abandono (Bajo/Medio/Alto/Crítico)
2. Factores clave que contribuyen a la situación actual
3. Predicción del comportamiento futuro si no se interviene
4. 3-5 intervenciones específicas y prácticas que el docente puede implementar
5. Patrón de aprendizaje identificado
6. Nivel de confianza del análisis (0-100%)

Sé específico, práctico y empático en tus recomendaciones.`;

        const result = await base44.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              nivel_riesgo: { type: "string" },
              factores_clave: { type: "string" },
              prediccion: { type: "string" },
              intervenciones: { type: "string" },
              patron_identificado: { type: "string" },
              confianza: { type: "number" }
            },
            required: ["nivel_riesgo", "factores_clave", "prediccion", "intervenciones", "patron_identificado", "confianza"]
          }
        });

        // Ensure result structure matches expectations
        const { nivel_riesgo, factores_clave, prediccion, intervenciones, patron_identificado, confianza } = result;

        await createInsightMutation.mutateAsync({
          estudiante_id: student.id,
          estudiante_nombre: student.nombre_completo,
          tipo_analisis: "Riesgo de Abandono",
          nivel_riesgo: nivel_riesgo,
          factores_clave: factores_clave,
          prediccion: prediccion,
          intervenciones_sugeridas: intervenciones,
          confianza_analisis: confianza,
          created_date: new Date().toISOString()
        });

        await createInsightMutation.mutateAsync({
          estudiante_id: student.id,
          estudiante_nombre: student.nombre_completo,
          tipo_analisis: "Patrón de Aprendizaje",
          patron_identificado: patron_identificado,
          intervenciones_sugeridas: intervenciones,
          confianza_analisis: confianza,
          created_date: new Date().toISOString()
        });

        if (nivel_riesgo === "Alto" || nivel_riesgo === "Crítico") {
          await createInsightMutation.mutateAsync({
            estudiante_id: student.id,
            estudiante_nombre: student.nombre_completo,
            tipo_analisis: "Intervención Temprana",
            nivel_riesgo: nivel_riesgo,
            intervenciones_sugeridas: intervenciones,
            confianza_analisis: confianza,
            created_date: new Date().toISOString()
          });
        }
      }

      toast.success(`Análisis IA completado para ${needAttention.length} estudiantes`);
      setActiveTab("ia");
    } catch (error) {
      toast.error('Error al generar análisis IA');
      console.error("Error generating AI insights:", error);
    }
    setIsGeneratingInsights(false);
  };

  if (loadingStudents) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>);

  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-3">
            <BarChart3 className="w-10 h-10 text-blue-600" />
            Análisis de Progreso
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Visualizaciones, métricas e insights con IA
          </p>
        </div>
        <Button
          onClick={generateAIInsights}
          disabled={isGeneratingInsights || needAttention.length === 0}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">

          {isGeneratingInsights ?
          <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analizando con IA...
            </> :

          <>
              <Brain className="w-4 h-4 mr-2" />
              Generar Insights IA
            </>
          }
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="dark:bg-slate-800">
          <TabsTrigger value="general" className="dark:data-[state=active]:bg-slate-700">
            <BarChart3 className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="ia" className="dark:data-[state=active]:bg-slate-700">
            <Brain className="w-4 h-4 mr-2" />
            Insights IA
            {aiInsights.length > 0 &&
            <Badge className="ml-2 bg-purple-600 text-white dark:bg-purple-800">
                {aiInsights.length}
              </Badge>
            }
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          {/* Filters */}
          <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Select value={filterNivel} onValueChange={setFilterNivel}>
                  <SelectTrigger className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue placeholder="Selecciona un nivel" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Todos">Todos los niveles</SelectItem>
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Superior">Superior</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterMateria} onValueChange={setFilterMateria}>
                  <SelectTrigger className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue placeholder="Selecciona una materia" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Todas">Todas las materias</SelectItem>
                    {materias.map((materia) =>
                    <SelectItem key={materia} value={materia}>{materia}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Estudiantes Activos</span>
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.activeStudents}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">de {filteredStudents.length} totales</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Progreso Promedio</span>
                  <Target className="w-5 h-5 text-purple-500" />
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{Math.round(stats.avgProgress)}%</div>
                <div className="flex items-center gap-1 mt-1">
                  {stats.avgProgress >= 70 ?
                  <TrendingUp className="w-4 h-4 text-green-500" /> :

                  <TrendingDown className="w-4 h-4 text-red-500" />
                  }
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.avgProgress >= 70 ? 'Buen rendimiento' : 'Requiere atención'}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Asistencia Promedio</span>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{Math.round(stats.avgAttendance)}%</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">última actualización</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Necesitan Apoyo</span>
                  <AlertCircle className="w-5 h-5 text-orange-500" />
                </div>
                <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.struggling}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">progreso menor al 50%</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 1 */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  Progreso y Asistencia Individual
                </CardTitle>
              </CardHeader>
              <CardContent>
                {progressData.length > 0 ?
                <ProgressChart data={progressData} /> :

                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    No hay datos suficientes para mostrar
                  </div>
                }
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Rendimiento por Materia
                </CardTitle>
              </CardHeader>
              <CardContent>
                {subjectPerformance.length > 0 ?
                <SubjectPerformanceChart data={subjectPerformance} /> :

                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    No hay datos suficientes para mostrar
                  </div>
                }
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid lg:grid-cols-3 gap-6 mb-6">
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <Brain className="w-5 h-5 text-purple-600" />
                  Uso del Tutor IA
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tutorSessions.length > 0 ?
                <TutorUsageChart data={tutorUsage} /> :

                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    No hay consultas registradas
                  </div>
                }
                <div className="mt-4 text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{tutorSessions.length}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">consultas totales</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  Áreas Problemáticas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {problemAreas.length > 0 ?
                <div className="space-y-3">
                    {problemAreas.map((area, idx) =>
                  <div key={idx} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{area.materia}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Requiere atención</p>
                        </div>
                        <Badge className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400">
                          {area.promedio}%
                        </Badge>
                      </div>
                  )}
                  </div> :

                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                    <p>No hay áreas problemáticas</p>
                  </div>
                }
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <BookOpen className="w-5 h-5 text-green-600" />
                  Efectividad de Recursos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {resourceEffectiveness.porcentaje}%
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">recursos compartidos</p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Total de recursos</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{resourceEffectiveness.total}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Compartidos</span>
                    <span className="font-semibold text-green-700 dark:text-green-400">{resourceEffectiveness.compartidos}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Clases generadas IA</span>
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {lessonPlans.filter((l) => l.generada_con_ia).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Student Lists */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Mejores Desempeños
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topStudents.length > 0 ?
                <div className="space-y-3">
                    {topStudents.map((student, idx) =>
                  <div key={student.id} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-100">{student.nombre_completo}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">{student.materia || 'Sin materia'}</p>
                          </div>
                        </div>
                        <Badge className="bg-green-600 text-white">
                          {student.progreso || 0}%
                        </Badge>
                      </div>
                  )}
                  </div> :

                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    No hay estudiantes registrados
                  </div>
                }
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-500 font-semibold tracking-tight leading-none flex items-center gap-2 dark:text-slate-100">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  Necesitan Atención
                </CardTitle>
              </CardHeader>
              <CardContent>
                {needAttention.length > 0 ?
                <div className="space-y-3">
                    {needAttention.map((student) =>
                  <div key={student.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{student.nombre_completo}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{student.materia || 'Sin materia'}</p>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 mb-1">
                            {student.progreso || 0}%
                          </Badge>
                          {(student.asistencia || 0) < 70 &&
                      <p className="text-xs text-red-600 dark:text-red-400">Baja asistencia</p>
                      }
                        </div>
                      </div>
                  )}
                  </div> :

                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                    <p>Todos los estudiantes van bien</p>
                  </div>
                }
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ia">
          <AIInsightsPanel
            insights={aiInsights}
            onViewStudent={(studentId) => navigate(createPageUrl("RutasAprendizaje", { estudiante_id: studentId }))} />

        </TabsContent>
      </Tabs>
    </div>);

}