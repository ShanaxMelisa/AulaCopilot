import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, MessageSquare, ArrowLeft, AlertCircle, CheckCircle, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function RetroalimentacionIA() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    materia: "",
    nivel: "Secundaria",
    tema: "",
    pregunta_evaluacion: "",
    respuesta_correcta: "",
    respuesta_estudiante: "",
    contexto_adicional: ""
  });
  const [feedback, setFeedback] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!formData.pregunta_evaluacion || !formData.respuesta_estudiante) {
      toast.error('Completa la pregunta y la respuesta del estudiante');
      return;
    }

    setIsGenerating(true);
    try {
      const prompt = `Eres un docente experto y evaluador pedagógico. Analiza la siguiente respuesta de un estudiante y proporciona retroalimentación constructiva, detallada y pedagógica:

Materia: ${formData.materia || "No especificada"}
Nivel: ${formData.nivel}
Tema: ${formData.tema || "No especificado"}

PREGUNTA/CONSIGNA:
${formData.pregunta_evaluacion}

${formData.respuesta_correcta ? `RESPUESTA CORRECTA/ESPERADA:\n${formData.respuesta_correcta}\n` : ''}

RESPUESTA DEL ESTUDIANTE:
${formData.respuesta_estudiante}

${formData.contexto_adicional ? `CONTEXTO ADICIONAL:\n${formData.contexto_adicional}\n` : ''}

Por favor proporciona:
1. Evaluación de la respuesta (correcta, parcialmente correcta, incorrecta)
2. Errores comunes identificados con explicaciones claras
3. Fortalezas de la respuesta (qué hizo bien el estudiante)
4. Áreas de mejora específicas
5. Retroalimentación constructiva y motivadora
6. Sugerencias concretas para mejorar la comprensión del tema
7. Recursos o actividades recomendadas

La retroalimentación debe ser clara, empática, constructiva y orientada al aprendizaje.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            evaluacion: { type: "string" },
            errores_comunes: { type: "string" },
            fortalezas: { type: "string" },
            areas_mejora: { type: "string" },
            retroalimentacion: { type: "string" },
            sugerencias: { type: "string" },
            recursos_recomendados: { type: "string" }
          }
        }
      });

      setFeedback(result);
      toast.success('¡Retroalimentación generada exitosamente!');
    } catch (error) {
      toast.error('Error al generar retroalimentación. Inténtalo nuevamente.');
      console.error(error);
    }
    setIsGenerating(false);
  };

  const resetForm = () => {
    setFormData({
      materia: "",
      nivel: "Secundaria",
      tema: "",
      pregunta_evaluacion: "",
      respuesta_correcta: "",
      respuesta_estudiante: "",
      contexto_adicional: ""
    });
    setFeedback(null);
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
          Retroalimentación Automatizada con IA
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Analiza respuestas de estudiantes y genera retroalimentación pedagógica personalizada
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Datos de la Evaluación
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="materia" className="dark:text-slate-300">Materia</Label>
                <Select
                  value={formData.materia}
                  onValueChange={(value) => setFormData({ ...formData, materia: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Matemática">Matemática</SelectItem>
                    <SelectItem value="Lengua">Lengua</SelectItem>
                    <SelectItem value="Historia">Historia</SelectItem>
                    <SelectItem value="Ciencias">Ciencias</SelectItem>
                    <SelectItem value="Geografía">Geografía</SelectItem>
                    <SelectItem value="Inglés">Inglés</SelectItem>
                    <SelectItem value="Física">Física</SelectItem>
                    <SelectItem value="Química">Química</SelectItem>
                    <SelectItem value="Otra">Otra</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="nivel" className="dark:text-slate-300">Nivel</Label>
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
            </div>

            <div>
              <Label htmlFor="tema" className="dark:text-slate-300">Tema (opcional)</Label>
              <Textarea
                id="tema"
                placeholder="Ej: Ecuaciones cuadráticas, Segunda Guerra Mundial, Fotosíntesis..."
                value={formData.tema}
                onChange={(e) => setFormData({ ...formData, tema: e.target.value })}
                className="mt-1 h-16 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="pregunta" className="dark:text-slate-300">Pregunta/Consigna de la Evaluación *</Label>
              <Textarea
                id="pregunta"
                placeholder="Escribe la pregunta o consigna que se le dio al estudiante..."
                value={formData.pregunta_evaluacion}
                onChange={(e) => setFormData({ ...formData, pregunta_evaluacion: e.target.value })}
                className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="respuesta_correcta" className="dark:text-slate-300">Respuesta Correcta/Esperada (opcional)</Label>
              <Textarea
                id="respuesta_correcta"
                placeholder="Escribe la respuesta correcta o esperada para comparar..."
                value={formData.respuesta_correcta}
                onChange={(e) => setFormData({ ...formData, respuesta_correcta: e.target.value })}
                className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="respuesta_estudiante" className="dark:text-slate-300">Respuesta del Estudiante *</Label>
              <Textarea
                id="respuesta_estudiante"
                placeholder="Pega aquí la respuesta del estudiante que quieres evaluar..."
                value={formData.respuesta_estudiante}
                onChange={(e) => setFormData({ ...formData, respuesta_estudiante: e.target.value })}
                className="mt-1 h-32 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="contexto" className="dark:text-slate-300">Contexto Adicional (opcional)</Label>
              <Textarea
                id="contexto"
                placeholder="Agrega contexto adicional: dificultades previas del estudiante, clase específica, etc..."
                value={formData.contexto_adicional}
                onChange={(e) => setFormData({ ...formData, contexto_adicional: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generar Retroalimentación
                  </>
                )}
              </Button>
              <Button
                onClick={resetForm}
                variant="outline"
                className="dark:border-slate-600 dark:text-slate-300"
              >
                Limpiar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle>Retroalimentación Generada</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!feedback ? (
              <div className="text-center py-12">
                <MessageSquare className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Completa los datos y presiona "Generar Retroalimentación" para obtener el análisis
                </p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[600px] overflow-y-auto">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Evaluación</h3>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {feedback.evaluacion}
                    </p>
                  </div>
                </div>

                {feedback.fortalezas && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">Fortalezas</h3>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.fortalezas}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.errores_comunes && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">Errores Comunes Identificados</h3>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.errores_comunes}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.areas_mejora && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-5 h-5 text-orange-600" />
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">Áreas de Mejora</h3>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.areas_mejora}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Retroalimentación para el Estudiante</h3>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {feedback.retroalimentacion}
                    </p>
                  </div>
                </div>

                {feedback.sugerencias && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">Sugerencias de Mejora</h3>
                    </div>
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.sugerencias}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.recursos_recomendados && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-5 h-5 text-yellow-600" />
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">Recursos Recomendados</h3>
                    </div>
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.recursos_recomendados}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}