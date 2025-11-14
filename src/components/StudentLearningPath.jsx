import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, CheckCircle, Circle, BookOpen, Target, Trophy, Star, Brain } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import GamificationPanel from "./GamificationPanel";

export default function StudentLearningPath({ student, onClose }) {
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingMaterial, setIsGeneratingMaterial] = useState(false);
  const [formData, setFormData] = useState({
    materia: student.materia || "",
    nivel: student.nivel || "Secundaria",
    estilo_aprendizaje: "Mixto",
    ritmo: "Normal",
    areas_mejora: "",
    fortalezas: "",
    objetivos: ""
  });

  const { data: existingPath } = useQuery({
    queryKey: ['learningPath', student.id],
    queryFn: async () => {
      const paths = await base44.entities.LearningPath.filter({ 
        estudiante_id: student.id,
        activa: true 
      });
      return paths[0];
    },
  });

  const { data: recommendations = [] } = useQuery({
    queryKey: ['studentRecommendations', student.id],
    queryFn: () => base44.entities.LearningRecommendation.filter({ estudiante_id: student.id }),
  });

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements', student.id],
    queryFn: () => base44.entities.Achievement.filter({ estudiante_id: student.id }),
  });

  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Student.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });

  const createAchievementMutation = useMutation({
    mutationFn: (data) => base44.entities.Achievement.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['achievements', student.id] });
    },
  });

  const createPathMutation = useMutation({
    mutationFn: (data) => base44.entities.LearningPath.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningPaths'] });
      queryClient.invalidateQueries({ queryKey: ['learningPath', student.id] });
    },
  });

  const createRecommendationMutation = useMutation({
    mutationFn: (data) => base44.entities.LearningRecommendation.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['studentRecommendations', student.id] });
    },
  });

  const toggleRecommendationMutation = useMutation({
    mutationFn: async ({ id, completada }) => {
      await base44.entities.LearningRecommendation.update(id, { 
        completada,
        fecha_completada: completada ? new Date().toISOString().split('T')[0] : null
      });
      return { completada };
    },
    onSuccess: async ({ completada }) => {
      queryClient.invalidateQueries({ queryKey: ['studentRecommendations', student.id] });
      
      if (completada) {
        const puntosActuales = student.puntos_totales || 0;
        const nuevosPuntos = puntosActuales + 10;
        
        await updateStudentMutation.mutateAsync({
          id: student.id,
          data: { puntos_totales: nuevosPuntos }
        });

        toast.success('¡+10 puntos! 🌟');

        const completadas = recommendations.filter(r => r.completada).length + 1;
        
        if (completadas === 1) {
          await createAchievementMutation.mutateAsync({
            estudiante_id: student.id,
            estudiante_nombre: student.nombre_completo,
            tipo: "Bronce",
            categoria: "Actividades",
            titulo: "Primer Paso",
            descripcion: "Completaste tu primera actividad",
            icono: "🥉",
            puntos_otorgados: 50
          });
          await updateStudentMutation.mutateAsync({
            id: student.id,
            data: { puntos_totales: nuevosPuntos + 50 }
          });
          toast.success('¡Nuevo logro desbloqueado: Primer Paso! +50 puntos 🥉');
        }

        if (completadas === 5) {
          await createAchievementMutation.mutateAsync({
            estudiante_id: student.id,
            estudiante_nombre: student.nombre_completo,
            tipo: "Plata",
            categoria: "Actividades",
            titulo: "En Racha",
            descripcion: "Completaste 5 actividades",
            icono: "🥈",
            puntos_otorgados: 100
          });
          await updateStudentMutation.mutateAsync({
            id: student.id,
            data: { puntos_totales: nuevosPuntos + 100 }
          });
          toast.success('¡Nuevo logro desbloqueado: En Racha! +100 puntos 🥈');
        }

        if (completadas === 10) {
          await createAchievementMutation.mutateAsync({
            estudiante_id: student.id,
            estudiante_nombre: student.nombre_completo,
            tipo: "Oro",
            categoria: "Actividades",
            titulo: "Imparable",
            descripcion: "Completaste 10 actividades",
            icono: "🥇",
            puntos_otorgados: 200
          });
          await updateStudentMutation.mutateAsync({
            id: student.id,
            data: { puntos_totales: nuevosPuntos + 200 }
          });
          toast.success('¡Nuevo logro desbloqueado: Imparable! +200 puntos 🥇');
        }

        if (student.progreso >= 80 && !achievements.some(a => a.categoria === "Progreso" && a.tipo === "Oro")) {
          await createAchievementMutation.mutateAsync({
            estudiante_id: student.id,
            estudiante_nombre: student.nombre_completo,
            tipo: "Oro",
            categoria: "Progreso",
            titulo: "Excelencia",
            descripcion: "Alcanzaste 80% de progreso",
            icono: "🥇",
            puntos_otorgados: 250
          });
          await updateStudentMutation.mutateAsync({
            id: student.id,
            data: { puntos_totales: nuevosPuntos + 250 }
          });
          toast.success('¡Nuevo logro desbloqueado: Excelencia! +250 puntos 🥇');
        }
      }
    },
  });

  useEffect(() => {
    if (existingPath) {
      setFormData({
        materia: existingPath.materia,
        nivel: existingPath.nivel,
        estilo_aprendizaje: existingPath.estilo_aprendizaje || "Mixto",
        ritmo: existingPath.ritmo || "Normal",
        areas_mejora: existingPath.areas_mejora || "",
        fortalezas: existingPath.fortalezas || "",
        objetivos: existingPath.objetivos || ""
      });
    }
  }, [existingPath]);

  const generateLearningPath = async () => {
    if (!formData.materia) {
      toast.error('La materia es obligatoria');
      return;
    }

    setIsGenerating(true);
    try {
      const prompt = `Como experto en pedagogía, analiza el siguiente perfil de estudiante y genera un plan de aprendizaje personalizado:

Estudiante: ${student.nombre_completo}
Nivel: ${formData.nivel}
Materia: ${formData.materia}
Progreso actual: ${student.progreso}%
Asistencia: ${student.asistencia}%
Estilo de aprendizaje: ${formData.estilo_aprendizaje}
Ritmo sugerido: ${formData.ritmo}
Áreas de mejora: ${formData.areas_mejora || "No especificadas"}
Fortalezas: ${formData.fortalezas || "No especificadas"}
Objetivos: ${formData.objetivos || "Mejorar rendimiento general"}

Genera:
1. Un plan de acción detallado y personalizado
2. 5-7 recomendaciones específicas de actividades, ejercicios o recursos
3. Cada recomendación debe incluir título, descripción, tipo (Recurso/Actividad/Ejercicio) y prioridad (1-5)

Responde en formato JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            plan_accion: { type: "string" },
            recomendaciones: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  titulo: { type: "string" },
                  descripcion: { type: "string" },
                  tipo: { type: "string" },
                  prioridad: { type: "number" }
                }
              }
            }
          }
        }
      });

      const pathData = {
        estudiante_id: student.id,
        estudiante_nombre: student.nombre_completo,
        ...formData,
        plan_accion: result.plan_accion,
        activa: true
      };

      const newPath = await createPathMutation.mutateAsync(pathData);

      for (const rec of result.recomendaciones) {
        await createRecommendationMutation.mutateAsync({
          learning_path_id: newPath.id,
          estudiante_id: student.id,
          tipo: rec.tipo,
          titulo: rec.titulo,
          descripcion: rec.descripcion,
          prioridad: rec.prioridad,
          completada: false
        });
      }

      if (achievements.length === 0) {
        await createAchievementMutation.mutateAsync({
          estudiante_id: student.id,
          estudiante_nombre: student.nombre_completo,
          tipo: "Bronce",
          categoria: "Explorador",
          titulo: "Nuevo Viaje",
          descripcion: "Comenzaste tu ruta de aprendizaje personalizada",
          icono: "🥉",
          puntos_otorgados: 100
        });
        await updateStudentMutation.mutateAsync({
          id: student.id,
          data: { puntos_totales: 100 }
        });
        toast.success('¡Nuevo logro desbloqueado: Nuevo Viaje! +100 puntos 🥉');
      }

      toast.success('Ruta de aprendizaje generada exitosamente');
    } catch (error) {
      toast.error('Error al generar la ruta');
      console.error(error);
    }
    setIsGenerating(false);
  };

  const generateAdditionalMaterial = async () => {
    if (!existingPath) {
      toast.error('Primero debes crear una ruta de aprendizaje');
      return;
    }

    setIsGeneratingMaterial(true);
    try {
      const completedRecs = recommendations.filter(r => r.completada);
      const pendingRecs = recommendations.filter(r => !r.completada);

      const prompt = `Eres un pedagogo experto. Basándote en el progreso del estudiante, genera material de estudio y ejercicios adicionales personalizados:

Estudiante: ${student.nombre_completo}
Nivel: ${existingPath.nivel}
Materia: ${existingPath.materia}
Progreso actual: ${student.progreso}%
Estilo de aprendizaje: ${existingPath.estilo_aprendizaje}
Áreas de mejora: ${existingPath.areas_mejora}

Actividades completadas: ${completedRecs.length}
Actividades pendientes: ${pendingRecs.length}

${student.progreso < 50 ? 'El estudiante tiene dificultades y necesita refuerzo intensivo.' : student.progreso < 70 ? 'El estudiante progresa pero necesita más práctica.' : 'El estudiante va bien, sugerir desafíos avanzados.'}

Genera 3-5 nuevas recomendaciones de material de estudio o ejercicios que:
1. Sean específicos para sus áreas de dificultad
2. Se adapten a su estilo de aprendizaje
3. Sean progresivos en dificultad
4. Incluyan recursos prácticos y ejercicios concretos

Responde en formato JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            recomendaciones: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  titulo: { type: "string" },
                  descripcion: { type: "string" },
                  tipo: { type: "string" },
                  prioridad: { type: "number" }
                }
              }
            }
          }
        }
      });

      for (const rec of result.recomendaciones) {
        await createRecommendationMutation.mutateAsync({
          learning_path_id: existingPath.id,
          estudiante_id: student.id,
          tipo: rec.tipo,
          titulo: rec.titulo,
          descripcion: rec.descripcion,
          prioridad: rec.prioridad,
          completada: false
        });
      }

      toast.success(`¡${result.recomendaciones.length} nuevas actividades generadas!`);
    } catch (error) {
      toast.error('Error al generar material adicional');
      console.error(error);
    }
    setIsGeneratingMaterial(false);
  };

  return (
    <Tabs defaultValue="ruta" className="w-full">
      <TabsList className="grid w-full grid-cols-2 dark:bg-slate-700">
        <TabsTrigger value="ruta" className="dark:data-[state=active]:bg-slate-600">
          <Target className="w-4 h-4 mr-2" />
          Ruta de Aprendizaje
        </TabsTrigger>
        <TabsTrigger value="gamificacion" className="dark:data-[state=active]:bg-slate-600">
          <Trophy className="w-4 h-4 mr-2" />
          Logros y Puntos
        </TabsTrigger>
      </TabsList>

      <TabsContent value="ruta" className="space-y-6 mt-6">
        {!existingPath ? (
          <Card className="border-none dark:bg-slate-700/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-slate-100">
                <Target className="w-5 h-5" />
                Crear Ruta de Aprendizaje Personalizada
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="dark:text-slate-300">Materia *</Label>
                  <Input
                    value={formData.materia}
                    onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                </div>
                <div>
                  <Label className="dark:text-slate-300">Nivel</Label>
                  <Select value={formData.nivel} onValueChange={(v) => setFormData({ ...formData, nivel: v })}>
                    <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                      <SelectItem value="Primaria">Primaria</SelectItem>
                      <SelectItem value="Secundaria">Secundaria</SelectItem>
                      <SelectItem value="Superior">Superior</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="dark:text-slate-300">Estilo de Aprendizaje</Label>
                  <Select value={formData.estilo_aprendizaje} onValueChange={(v) => setFormData({ ...formData, estilo_aprendizaje: v })}>
                    <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                      <SelectItem value="Visual">Visual</SelectItem>
                      <SelectItem value="Auditivo">Auditivo</SelectItem>
                      <SelectItem value="Kinestésico">Kinestésico</SelectItem>
                      <SelectItem value="Lectura/Escritura">Lectura/Escritura</SelectItem>
                      <SelectItem value="Mixto">Mixto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="dark:text-slate-300">Ritmo</Label>
                  <Select value={formData.ritmo} onValueChange={(v) => setFormData({ ...formData, ritmo: v })}>
                    <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                      <SelectItem value="Acelerado">Acelerado</SelectItem>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Refuerzo">Refuerzo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="dark:text-slate-300">Áreas de Mejora</Label>
                <Textarea
                  value={formData.areas_mejora}
                  onChange={(e) => setFormData({ ...formData, areas_mejora: e.target.value })}
                  placeholder="Ej: Comprensión lectora, resolución de problemas..."
                  className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>

              <div>
                <Label className="dark:text-slate-300">Fortalezas</Label>
                <Textarea
                  value={formData.fortalezas}
                  onChange={(e) => setFormData({ ...formData, fortalezas: e.target.value })}
                  placeholder="Ej: Participación activa, creatividad..."
                  className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>

              <div>
                <Label className="dark:text-slate-300">Objetivos de Aprendizaje</Label>
                <Textarea
                  value={formData.objetivos}
                  onChange={(e) => setFormData({ ...formData, objetivos: e.target.value })}
                  placeholder="Ej: Mejorar promedio a 8, desarrollar pensamiento crítico..."
                  className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>

              <Button
                onClick={generateLearningPath}
                disabled={isGenerating}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generando con IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generar Ruta Personalizada
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="border-none dark:bg-slate-700/50">
              <CardHeader>
                <CardTitle className="dark:text-slate-100">Plan de Acción Personalizado</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  <div className="flex gap-2">
                    <Badge className="dark:bg-blue-900/30 dark:text-blue-400">{existingPath.estilo_aprendizaje}</Badge>
                    <Badge className="dark:bg-purple-900/30 dark:text-purple-400">{existingPath.ritmo}</Badge>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{existingPath.plan_accion}</p>
              </CardContent>
            </Card>

            <Card className="border-none dark:bg-slate-700/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 dark:text-slate-100">
                    <BookOpen className="w-5 h-5" />
                    Actividades Recomendadas ({recommendations.filter(r => !r.completada).length} pendientes)
                  </CardTitle>
                  <Button
                    onClick={generateAdditionalMaterial}
                    disabled={isGeneratingMaterial}
                    variant="outline"
                    size="sm"
                    className="dark:border-slate-600 dark:text-slate-300"
                  >
                    {isGeneratingMaterial ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4 mr-2" />
                        Más Material IA
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                      No hay recomendaciones aún
                    </p>
                  ) : (
                    recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className={`p-4 rounded-lg border transition-all ${
                          rec.completada 
                            ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30' 
                            : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleRecommendationMutation.mutate({ 
                              id: rec.id, 
                              completada: !rec.completada 
                            })}
                            className="mt-1"
                          >
                            {rec.completada ? (
                              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-400" />
                            )}
                          </button>
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className={`font-semibold dark:text-slate-100 ${rec.completada ? 'line-through' : ''}`}>
                                {rec.titulo}
                              </h4>
                              <div className="flex gap-2">
                                <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{rec.tipo}</Badge>
                                <Badge className={
                                  rec.prioridad >= 4 ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                                  rec.prioridad >= 3 ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                  'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                                }>
                                  Prioridad {rec.prioridad}
                                </Badge>
                              </div>
                            </div>
                            <p className={`text-sm text-slate-600 dark:text-slate-400 mt-1 ${rec.completada ? 'line-through' : ''}`}>
                              {rec.descripcion}
                            </p>
                            {rec.completada ? (
                              rec.fecha_completada && (
                                <div className="flex items-center gap-2 mt-2">
                                  <p className="text-xs text-green-600 dark:text-green-400">
                                    Completada el {new Date(rec.fecha_completada).toLocaleDateString('es-ES')}
                                  </p>
                                  <Badge className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400">
                                    <Star className="w-3 h-3 mr-1" />
                                    +10 XP
                                  </Badge>
                                </div>
                              )
                            ) : (
                              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                                🎯 Completa para ganar +10 puntos
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </TabsContent>

      <TabsContent value="gamificacion" className="mt-6">
        <GamificationPanel 
          student={student}
          achievements={achievements}
          recommendations={recommendations}
        />
      </TabsContent>
    </Tabs>
  );
}