import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, MessageSquare, ArrowLeft, AlertCircle, CheckCircle, Lightbulb, Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function RetroalimentacionIA() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    materia: "",
    nivel: "Secundaria",
    tipo_trabajo: "Ensayo",
    tema: "",
    criterios_evaluacion: "",
    trabajo_estudiante: "",
    nombre_estudiante: "",
    contexto_adicional: ""
  });
  const [feedback, setFeedback] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      toast.info('Procesando archivo...');
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const response = await fetch(file_url);
      const text = await response.text();
      
      setFormData({ ...formData, trabajo_estudiante: text.substring(0, 5000) });
      toast.success('Archivo cargado');
    } catch (error) {
      toast.error('Error al cargar el archivo');
      console.error(error);
    }
  };

  const handleGenerate = async () => {
    if (!formData.trabajo_estudiante) {
      toast.error('Pega o carga el trabajo del estudiante');
      return;
    }

    setIsGenerating(true);
    try {
      const prompt = `Como docente experto y evaluador pedagógico, analiza el siguiente trabajo de estudiante y proporciona retroalimentación constructiva, detallada y accionable:

INFORMACIÓN DEL TRABAJO:
${formData.nombre_estudiante ? `Estudiante: ${formData.nombre_estudiante}\n` : ''}
Materia: ${formData.materia || "No especificada"}
Nivel: ${formData.nivel}
Tipo de trabajo: ${formData.tipo_trabajo}
Tema: ${formData.tema || "No especificado"}

${formData.criterios_evaluacion ? `CRITERIOS DE EVALUACIÓN:\n${formData.criterios_evaluacion}\n` : ''}

TRABAJO DEL ESTUDIANTE:
${formData.trabajo_estudiante}

${formData.contexto_adicional ? `CONTEXTO ADICIONAL:\n${formData.contexto_adicional}\n` : ''}

Proporciona un análisis pedagógico completo con:

1. **Evaluación General**: Valoración global del trabajo (correcta, parcialmente correcta, necesita mejora)

2. **Fortalezas Identificadas**: Aspectos positivos del trabajo, qué hizo bien el estudiante

3. **Errores Comunes**: Identifica errores específicos con explicaciones claras de por qué son errores

4. **Análisis de Contenido**: Evalúa la comprensión del tema, profundidad del análisis, y desarrollo de ideas

5. **Aspectos Técnicos**: Ortografía, gramática, estructura, formato (según el tipo de trabajo)

6. **Áreas de Mejora**: Aspectos específicos que necesitan mejorar con ejemplos concretos

7. **Retroalimentación Constructiva**: Comentarios motivadores y específicos para el estudiante

8. **Sugerencias Concretas**: Pasos específicos para mejorar (ejercicios, recursos, estrategias)

9. **Calificación Sugerida**: Si aplica, sugiere una calificación con justificación

La retroalimentación debe ser clara, empática, constructiva y orientada al aprendizaje. Actúa como una primera revisión para ayudar al docente.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            evaluacion_general: { type: "string" },
            fortalezas: { type: "string" },
            errores_comunes: { type: "string" },
            analisis_contenido: { type: "string" },
            aspectos_tecnicos: { type: "string" },
            areas_mejora: { type: "string" },
            retroalimentacion: { type: "string" },
            sugerencias: { type: "string" },
            calificacion_sugerida: { type: "string" }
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
      tipo_trabajo: "Ensayo",
      tema: "",
      criterios_evaluacion: "",
      trabajo_estudiante: "",
      nombre_estudiante: "",
      contexto_adicional: ""
    });
    setFeedback(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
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
          Revisión y Retroalimentación con IA
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Primera revisión automatizada de trabajos estudiantiles - ensayos, ejercicios, proyectos
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Trabajo del Estudiante
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nombre" className="dark:text-slate-300">Nombre Estudiante (opcional)</Label>
                <Input
                  id="nombre"
                  placeholder="Nombre del estudiante"
                  value={formData.nombre_estudiante}
                  onChange={(e) => setFormData({ ...formData, nombre_estudiante: e.target.value })}
                  className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>

              <div>
                <Label htmlFor="tipo" className="dark:text-slate-300">Tipo de Trabajo</Label>
                <Select
                  value={formData.tipo_trabajo}
                  onValueChange={(value) => setFormData({ ...formData, tipo_trabajo: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Ensayo">Ensayo</SelectItem>
                    <SelectItem value="Ejercicio">Ejercicio/Problema</SelectItem>
                    <SelectItem value="Informe">Informe</SelectItem>
                    <SelectItem value="Proyecto">Proyecto</SelectItem>
                    <SelectItem value="Examen">Examen/Evaluación</SelectItem>
                    <SelectItem value="Tarea">Tarea</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="materia" className="dark:text-slate-300">Materia</Label>
                <Input
                  id="materia"
                  placeholder="Ej: Lengua, Matemática..."
                  value={formData.materia}
                  onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                  className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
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
              <Label htmlFor="tema" className="dark:text-slate-300">Tema del Trabajo (opcional)</Label>
              <Input
                id="tema"
                placeholder="Ej: La Revolución Francesa, Ecuaciones cuadráticas..."
                value={formData.tema}
                onChange={(e) => setFormData({ ...formData, tema: e.target.value })}
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="criterios" className="dark:text-slate-300">Criterios de Evaluación (opcional)</Label>
              <Textarea
                id="criterios"
                placeholder="Ej: Argumentación sólida, uso de fuentes, estructura clara..."
                value={formData.criterios_evaluacion}
                onChange={(e) => setFormData({ ...formData, criterios_evaluacion: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="trabajo" className="dark:text-slate-300">Trabajo del Estudiante *</Label>
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline">
                    <Upload className="w-4 h-4" />
                    Cargar archivo
                  </div>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".txt,.doc,.docx,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <Textarea
                id="trabajo"
                placeholder="Pega aquí el trabajo completo del estudiante (ensayo, respuestas, ejercicios, etc.)..."
                value={formData.trabajo_estudiante}
                onChange={(e) => setFormData({ ...formData, trabajo_estudiante: e.target.value })}
                className="mt-1 h-48 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <Label htmlFor="contexto" className="dark:text-slate-300">Contexto Adicional (opcional)</Label>
              <Textarea
                id="contexto"
                placeholder="Contexto: nivel del curso, dificultades previas del estudiante, etc..."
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
            <CardTitle>Análisis y Retroalimentación</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!feedback ? (
              <div className="text-center py-12">
                <MessageSquare className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 mb-2">
                  Pega o carga el trabajo del estudiante para recibir retroalimentación automática
                </p>
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  Primera revisión pedagógica antes de tu calificación final
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[700px] overflow-y-auto">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Evaluación General</h4>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {feedback.evaluacion_general}
                    </p>
                  </div>
                </div>

                {feedback.fortalezas && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Fortalezas</h4>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.fortalezas}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.analisis_contenido && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Análisis de Contenido</h4>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.analisis_contenido}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.aspectos_tecnicos && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-cyan-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Aspectos Técnicos</h4>
                    </div>
                    <div className="bg-cyan-50 dark:bg-cyan-900/20 rounded-lg p-3 border border-cyan-200 dark:border-cyan-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.aspectos_tecnicos}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.errores_comunes && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Errores Identificados</h4>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200 dark:border-red-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.errores_comunes}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.areas_mejora && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-orange-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Áreas de Mejora</h4>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 border border-orange-200 dark:border-orange-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.areas_mejora}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Retroalimentación para el Estudiante</h4>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-3 border border-indigo-200 dark:border-indigo-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {feedback.retroalimentacion}
                    </p>
                  </div>
                </div>

                {feedback.sugerencias && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-yellow-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Sugerencias Específicas</h4>
                    </div>
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 border border-yellow-200 dark:border-yellow-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.sugerencias}
                      </p>
                    </div>
                  </div>
                )}

                {feedback.calificacion_sugerida && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-teal-600" />
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Calificación Sugerida</h4>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-3 border border-teal-200 dark:border-teal-900/50">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {feedback.calificacion_sugerida}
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