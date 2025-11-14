import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, FileText, ArrowLeft, Copy } from "lucide-react";
import { toast } from "sonner";

export default function GenerarEvaluacion() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    titulo: "",
    materia: "",
    nivel: "Secundaria",
    tipo_evaluacion: "Mixta",
    cantidad_preguntas: "10",
    temas: "",
    dificultad: "Media",
    incluir_respuestas: true,
    tipos_preguntas: {
      multiple_choice: true,
      verdadero_falso: true,
      completar: true,
      desarrollo: true,
      relacionar: false,
      ordenar: false,
      caso_estudio: false
    }
  });
  const [generatedEval, setGeneratedEval] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!formData.titulo || !formData.materia || !formData.temas) {
      toast.error('Completa el título, materia y temas');
      return;
    }

    setIsGenerating(true);
    try {
      const selectedTypes = Object.entries(formData.tipos_preguntas)
        .filter(([_, selected]) => selected)
        .map(([type, _]) => {
          const labels = {
            multiple_choice: "Opción múltiple",
            verdadero_falso: "Verdadero/Falso",
            completar: "Completar espacios",
            desarrollo: "Respuesta abierta/Desarrollo",
            relacionar: "Relacionar columnas",
            ordenar: "Ordenar secuencias",
            caso_estudio: "Análisis de casos"
          };
          return labels[type];
        });

      const prompt = `Eres un experto pedagogo y evaluador educativo. Genera una evaluación completa con las siguientes especificaciones:

Título: ${formData.titulo}
Materia: ${formData.materia}
Nivel educativo: ${formData.nivel}
Tipo: ${formData.tipo_evaluacion}
Cantidad de preguntas: ${formData.cantidad_preguntas}
Temas a evaluar: ${formData.temas}
Dificultad: ${formData.dificultad}
Tipos de preguntas a incluir: ${selectedTypes.join(", ")}
${formData.incluir_respuestas ? 'Incluye las respuestas correctas al final con explicaciones pedagógicas.' : 'Solo las preguntas, sin respuestas.'}

La evaluación debe:
1. Incluir variedad de tipos según lo especificado (distribuir equitativamente)
2. Evaluar diferentes niveles cognitivos (conocimiento, comprensión, aplicación, análisis, síntesis, evaluación)
3. Estar alineada con el nivel educativo especificado
4. Ser clara, precisa y sin ambigüedades
5. Incluir criterios de evaluación y puntaje sugerido para cada pregunta
6. Para preguntas de opción múltiple: 4 opciones con solo una correcta
7. Para relacionar columnas: incluir al menos 5 elementos por columna
8. Para casos de estudio: incluir contexto rico y preguntas de análisis profundo
${formData.incluir_respuestas ? '9. Al final, incluir solucionario detallado con explicaciones y rúbricas de evaluación' : ''}

Genera una evaluación profesional, diversa y lista para usar.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            instrucciones: { type: "string" },
            preguntas: { type: "string" },
            criterios_evaluacion: { type: "string" },
            respuestas: { type: "string" }
          }
        }
      });

      setGeneratedEval(result);
      toast.success('¡Evaluación generada exitosamente!');
    } catch (error) {
      toast.error('Error al generar la evaluación. Inténtalo nuevamente.');
      console.error(error);
    }
    setIsGenerating(false);
  };

  const copyToClipboard = () => {
    const text = `${formData.titulo}\n\n${generatedEval.instrucciones}\n\n${generatedEval.preguntas}\n\n${generatedEval.criterios_evaluacion}\n\n${formData.incluir_respuestas ? `RESPUESTAS:\n${generatedEval.respuestas}` : ''}`;
    navigator.clipboard.writeText(text);
    toast.success('Evaluación copiada al portapapeles');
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
          Generar Evaluación con IA
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Crea evaluaciones diversas y personalizadas con múltiples tipos de preguntas
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Datos de la Evaluación
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="titulo" className="dark:text-slate-300">Título de la Evaluación *</Label>
              <Input
                id="titulo"
                placeholder="Ej: Examen Final de Matemática - Álgebra"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="materia" className="dark:text-slate-300">Materia *</Label>
              <Input
                id="materia"
                placeholder="Ej: Matemática, Historia, Ciencias"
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
                <Label htmlFor="dificultad" className="dark:text-slate-300">Dificultad</Label>
                <Select
                  value={formData.dificultad}
                  onValueChange={(value) => setFormData({ ...formData, dificultad: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Baja">Baja</SelectItem>
                    <SelectItem value="Media">Media</SelectItem>
                    <SelectItem value="Alta">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="cantidad" className="dark:text-slate-300">Cantidad de Preguntas</Label>
              <Input
                id="cantidad"
                type="number"
                min="1"
                max="50"
                value={formData.cantidad_preguntas}
                onChange={(e) => setFormData({ ...formData, cantidad_preguntas: e.target.value })}
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="temas" className="dark:text-slate-300">Temas a Evaluar *</Label>
              <Textarea
                id="temas"
                placeholder="Ej: Ecuaciones lineales, sistemas de ecuaciones, funciones cuadráticas..."
                value={formData.temas}
                onChange={(e) => setFormData({ ...formData, temas: e.target.value })}
                className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label className="dark:text-slate-300 mb-3 block">Tipos de Preguntas</Label>
              <div className="space-y-2 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="multiple_choice"
                    checked={formData.tipos_preguntas.multiple_choice}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, multiple_choice: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="multiple_choice" className="dark:text-slate-300 cursor-pointer">Opción múltiple</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="verdadero_falso"
                    checked={formData.tipos_preguntas.verdadero_falso}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, verdadero_falso: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="verdadero_falso" className="dark:text-slate-300 cursor-pointer">Verdadero/Falso</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="completar"
                    checked={formData.tipos_preguntas.completar}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, completar: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="completar" className="dark:text-slate-300 cursor-pointer">Completar espacios</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="desarrollo"
                    checked={formData.tipos_preguntas.desarrollo}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, desarrollo: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="desarrollo" className="dark:text-slate-300 cursor-pointer">Respuesta abierta/Desarrollo</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="relacionar"
                    checked={formData.tipos_preguntas.relacionar}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, relacionar: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="relacionar" className="dark:text-slate-300 cursor-pointer">Relacionar columnas</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="ordenar"
                    checked={formData.tipos_preguntas.ordenar}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, ordenar: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="ordenar" className="dark:text-slate-300 cursor-pointer">Ordenar secuencias</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="caso_estudio"
                    checked={formData.tipos_preguntas.caso_estudio}
                    onChange={(e) => setFormData({ ...formData, tipos_preguntas: { ...formData.tipos_preguntas, caso_estudio: e.target.checked }})}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="caso_estudio" className="dark:text-slate-300 cursor-pointer">Análisis de casos</Label>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="respuestas"
                checked={formData.incluir_respuestas}
                onChange={(e) => setFormData({ ...formData, incluir_respuestas: e.target.checked })}
                className="w-4 h-4"
              />
              <Label htmlFor="respuestas" className="dark:text-slate-300 cursor-pointer">
                Incluir solucionario con respuestas
              </Label>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generar Evaluación
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-t-lg">
            <CardTitle>Evaluación Generada</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!generatedEval ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Completa los datos y presiona "Generar Evaluación" para ver tu evaluación personalizada
                </p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[600px] overflow-y-auto">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    📋 Instrucciones
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedEval.instrucciones}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    ❓ Preguntas
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedEval.preguntas}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    ✅ Criterios de Evaluación
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {generatedEval.criterios_evaluacion}
                    </p>
                  </div>
                </div>

                {formData.incluir_respuestas && generatedEval.respuestas && (
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                      🔑 Solucionario
                    </h3>
                    <div className="bg-green-50 dark:bg-green-900/10 rounded-lg p-4 border border-green-200 dark:border-green-900/30">
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {generatedEval.respuestas}
                      </p>
                    </div>
                  </div>
                )}

                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  className="w-full dark:border-slate-600 dark:text-slate-300"
                >
                  <Copy className="w-5 h-5 mr-2" />
                  Copiar al Portapapeles
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}