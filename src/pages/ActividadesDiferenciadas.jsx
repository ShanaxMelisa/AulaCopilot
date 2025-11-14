import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, Target, ArrowLeft, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function ActividadesDiferenciadas() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    materia: "",
    nivel: "Secundaria",
    tema_leccion: "",
    objetivos: "",
    estudiante_id: "",
    nivel_rendimiento: "Medio",
    contexto_evaluacion: ""
  });
  const [activities, setActivities] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const handleGenerate = async () => {
    if (!formData.tema_leccion) {
      toast.error('Completa al menos el tema de la lección');
      return;
    }

    setIsGenerating(true);
    try {
      const selectedStudent = students.find(s => s.id === formData.estudiante_id);
      
      const prompt = `Eres un pedagogo experto en enseñanza diferenciada. Genera actividades de aprendizaje personalizadas según el siguiente contexto:

Materia: ${formData.materia || "No especificada"}
Nivel: ${formData.nivel}
Tema de la lección: ${formData.tema_leccion}
Objetivos de aprendizaje: ${formData.objetivos || "No especificados"}

${selectedStudent ? `ESTUDIANTE ESPECÍFICO:
Nombre: ${selectedStudent.nombre_completo}
Progreso actual: ${selectedStudent.progreso}%
Notas del docente: ${selectedStudent.notas || "Sin notas"}
` : `NIVEL DE RENDIMIENTO: ${formData.nivel_rendimiento}`}

${formData.contexto_evaluacion ? `CONTEXTO DE EVALUACIÓN/DESEMPEÑO:\n${formData.contexto_evaluacion}\n` : ''}

Genera 3 grupos de actividades diferenciadas:

1. ACTIVIDADES DE REFUERZO (para estudiantes con dificultades):
   - Actividades con andamiaje y apoyo adicional
   - Enfoque en conceptos fundamentales
   - Ejercicios guiados paso a paso

2. ACTIVIDADES ESTÁNDAR (para estudiantes de nivel medio):
   - Actividades de práctica y aplicación
   - Balance entre desafío y apoyo
   - Ejercicios variados

3. ACTIVIDADES DE EXTENSIÓN (para estudiantes avanzados):
   - Desafíos de mayor complejidad
   - Proyectos de investigación
   - Actividades de pensamiento crítico

Cada grupo debe incluir 3-4 actividades específicas con:
- Descripción clara
- Duración estimada
- Recursos necesarios
- Cómo evaluar el logro

Las actividades deben ser prácticas, motivadoras y alineadas al tema.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            actividades_refuerzo: { type: "string" },
            actividades_estandar: { type: "string" },
            actividades_extension: { type: "string" },
            recomendaciones_implementacion: { type: "string" }
          }
        }
      });

      setActivities(result);
      toast.success('¡Actividades diferenciadas generadas exitosamente!');
    } catch (error) {
      toast.error('Error al generar actividades. Inténtalo nuevamente.');
      console.error(error);
    }
    setIsGenerating(false);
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
          Actividades Diferenciadas con IA
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Genera actividades adaptadas a diferentes niveles de desempeño
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Contexto de la Lección
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="materia" className="dark:text-slate-300">Materia</Label>
                <Input
                  id="materia"
                  placeholder="Ej: Matemática, Historia..."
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
              <Label htmlFor="tema" className="dark:text-slate-300">Tema de la Lección *</Label>
              <Textarea
                id="tema"
                placeholder="Ej: Ecuaciones lineales, La Revolución Francesa, El ciclo del agua..."
                value={formData.tema_leccion}
                onChange={(e) => setFormData({ ...formData, tema_leccion: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label htmlFor="objetivos" className="dark:text-slate-300">Objetivos de Aprendizaje</Label>
              <Textarea
                id="objetivos"
                placeholder="Ej: Resolver ecuaciones lineales, comprender causas de la revolución..."
                value={formData.objetivos}
                onChange={(e) => setFormData({ ...formData, objetivos: e.target.value })}
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
              <Label className="dark:text-slate-300 mb-3 block">Diferenciación</Label>
              
              <div>
                <Label htmlFor="estudiante" className="dark:text-slate-300 text-sm">Estudiante Específico (opcional)</Label>
                <Select
                  value={formData.estudiante_id}
                  onValueChange={(value) => setFormData({ ...formData, estudiante_id: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue placeholder="Seleccionar estudiante..." />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value={null}>Ninguno (general)</SelectItem>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nombre_completo} ({student.progreso || 0}%)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!formData.estudiante_id && (
                <div className="mt-3">
                  <Label htmlFor="rendimiento" className="dark:text-slate-300 text-sm">O Nivel de Rendimiento General</Label>
                  <Select
                    value={formData.nivel_rendimiento}
                    onValueChange={(value) => setFormData({ ...formData, nivel_rendimiento: value })}
                  >
                    <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                      <SelectItem value="Bajo">Bajo - Necesita refuerzo</SelectItem>
                      <SelectItem value="Medio">Medio - Estándar</SelectItem>
                      <SelectItem value="Alto">Alto - Avanzado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="contexto" className="dark:text-slate-300">Contexto de Evaluación (opcional)</Label>
              <Textarea
                id="contexto"
                placeholder="Ej: En la última evaluación el grupo tuvo dificultades con..., El estudiante mostró fortalezas en..."
                value={formData.contexto_evaluacion}
                onChange={(e) => setFormData({ ...formData, contexto_evaluacion: e.target.value })}
                className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generar Actividades
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800 dark:shadow-slate-900/50">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <CardTitle>Actividades Generadas</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!activities ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Completa los datos y presiona "Generar Actividades" para obtener propuestas diferenciadas
                </p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[600px] overflow-y-auto">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-orange-600 text-white">Refuerzo</Badge>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Actividades de Refuerzo</h3>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {activities.actividades_refuerzo}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-blue-600 text-white">Estándar</Badge>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Actividades Estándar</h3>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {activities.actividades_estandar}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-purple-600 text-white">Extensión</Badge>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Actividades de Extensión</h3>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {activities.actividades_extension}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Recomendaciones de Implementación</h3>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {activities.recomendaciones_implementacion}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}