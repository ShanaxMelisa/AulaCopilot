import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, Save, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function GenerarClase() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    titulo: "",
    materia: "",
    nivel: "Secundaria",
    duracion: "40 minutos",
    tema_especifico: "",
    objetivos_personalizados: "",
  });
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const saveMutation = useMutation({
    mutationFn: (planData) => base44.entities.LessonPlan.create(planData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonPlans'] });
      toast.success('¡Clase guardada exitosamente!');
      navigate(createPageUrl("MisClases"));
    },
  });

  const handleGenerate = async () => {
    if (!formData.titulo || !formData.materia) {
      toast.error('Por favor completa el título y la materia');
      return;
    }

    setIsGenerating(true);
    try {
      const prompt = `Eres un experto pedagogo y diseñador instruccional. Genera un plan de clase detallado y completo con las siguientes especificaciones:

Título: ${formData.titulo}
Materia: ${formData.materia}
Nivel educativo: ${formData.nivel}
Duración: ${formData.duracion}
${formData.tema_especifico ? `Tema específico: ${formData.tema_especifico}` : ''}
${formData.objetivos_personalizados ? `Objetivos específicos del docente: ${formData.objetivos_personalizados}` : ''}

El plan debe incluir:
1. Objetivos de aprendizaje claros y medibles (al menos 3)
2. Contenido detallado organizado por momentos (inicio, desarrollo, cierre)
3. Actividades dinámicas y participativas (incluir al menos 2-3 actividades innovadoras)
4. Recursos necesarios específicos
5. Método de evaluación apropiado

Haz el plan práctico, innovador y fácil de implementar. Incluye estrategias que aprovechen la tecnología cuando sea apropiado.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            objetivos: { type: "string" },
            contenido: { type: "string" },
            actividades: { type: "string" },
            recursos_necesarios: { type: "string" },
            evaluacion: { type: "string" }
          }
        }
      });

      setGeneratedPlan(result);
      toast.success('¡Plan de clase generado exitosamente!');
    } catch (error) {
      toast.error('Error al generar el plan. Inténtalo nuevamente.');
      console.error(error);
    }
    setIsGenerating(false);
  };

  const handleSave = () => {
    const planToSave = {
      titulo: formData.titulo,
      materia: formData.materia,
      nivel: formData.nivel,
      duracion: formData.duracion,
      objetivos: generatedPlan.objetivos,
      contenido: generatedPlan.contenido,
      actividades: generatedPlan.actividades,
      recursos_necesarios: generatedPlan.recursos_necesarios,
      evaluacion: generatedPlan.evaluacion,
      estado: "Planificada",
      generada_con_ia: true,
    };
    saveMutation.mutate(planToSave);
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al Panel
        </Button>
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Generar Clase con IA
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Crea planes de clase personalizados en segundos con inteligencia artificial
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Datos de la Clase
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="titulo" className="dark:text-slate-300">Título de la Clase *</Label>
              <Input
                id="titulo"
                placeholder="Ej: Introducción a la Inteligencia Artificial"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="materia" className="dark:text-slate-300">Materia *</Label>
              <Input
                id="materia"
                placeholder="Ej: Informática, Matemática, Lengua"
                value={formData.materia}
                onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nivel" className="dark:text-slate-300">Nivel Educativo</Label>
                <Select
                  value={formData.nivel}
                  onValueChange={(value) => setFormData({ ...formData, nivel: value })}
                >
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

              <div>
                <Label htmlFor="duracion" className="dark:text-slate-300">Duración</Label>
                <Input
                  id="duracion"
                  placeholder="40 minutos"
                  value={formData.duracion}
                  onChange={(e) => setFormData({ ...formData, duracion: e.target.value })}
                  className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="tema" className="dark:text-slate-300">Tema Específico (opcional)</Label>
              <Textarea
                id="tema"
                placeholder="Describe aspectos específicos que quieras incluir..."
                value={formData.tema_especifico}
                onChange={(e) => setFormData({ ...formData, tema_especifico: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="objetivos" className="dark:text-slate-300">Objetivos Personalizados (opcional)</Label>
              <Textarea
                id="objetivos"
                placeholder="Objetivos de aprendizaje que quieras enfatizar..."
                value={formData.objetivos_personalizados}
                onChange={(e) => setFormData({ ...formData, objetivos_personalizados: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generar Plan de Clase
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Plan */}
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
            <CardTitle>Plan de Clase Generado</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!generatedPlan ? (
              <div className="text-center py-12">
                <Sparkles className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Completa los datos y presiona "Generar Plan de Clase" para ver tu plan personalizado
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    🎯 Objetivos de Aprendizaje
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedPlan.objetivos}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    📚 Contenido
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedPlan.contenido}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    🎨 Actividades Dinámicas
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedPlan.actividades}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    🛠️ Recursos Necesarios
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedPlan.recursos_necesarios}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    ✅ Evaluación
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedPlan.evaluacion}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      Guardar Plan de Clase
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}