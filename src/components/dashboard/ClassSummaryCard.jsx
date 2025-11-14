import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function ClassSummaryCard({ students }) {
  const [summary, setSummary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateClassSummary = async () => {
    setIsGenerating(true);
    try {
      const avgProgress = students.length > 0 
        ? students.reduce((sum, s) => sum + (s.progreso || 0), 0) / students.length 
        : 0;
      const avgAttendance = students.length > 0 
        ? students.reduce((sum, s) => sum + (s.asistencia || 0), 0) / students.length 
        : 0;
      const struggling = students.filter(s => (s.progreso || 0) < 50).length;
      const excelling = students.filter(s => (s.progreso || 0) >= 80).length;

      const studentsData = students.slice(0, 20).map(s => ({
        nombre: s.nombre_completo,
        progreso: s.progreso || 0,
        asistencia: s.asistencia || 0,
        estado: s.estado,
        materia: s.materia,
        notas: s.notas
      }));

      const prompt = `Como experto pedagógico, analiza el siguiente grupo de estudiantes y proporciona un resumen ejecutivo de la clase:

MÉTRICAS GENERALES:
- Total de estudiantes: ${students.length}
- Progreso promedio: ${Math.round(avgProgress)}%
- Asistencia promedio: ${Math.round(avgAttendance)}%
- Estudiantes con dificultades: ${struggling}
- Estudiantes destacados: ${excelling}

MUESTRA DE ESTUDIANTES:
${JSON.stringify(studentsData, null, 2)}

Proporciona:
1. Un resumen ejecutivo del estado general de la clase (2-3 párrafos)
2. Principales tendencias observadas
3. Áreas de fortaleza del grupo
4. Áreas que requieren atención inmediata
5. Recomendaciones pedagógicas específicas y accionables

Sé conciso pero específico. El docente necesita información útil para tomar decisiones.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            resumen_ejecutivo: { type: "string" },
            tendencias: { type: "string" },
            fortalezas: { type: "string" },
            areas_atencion: { type: "string" },
            recomendaciones: { type: "string" }
          }
        }
      });

      setSummary(result);
      toast.success('Resumen generado exitosamente');
    } catch (error) {
      toast.error('Error al generar resumen');
      console.error(error);
    }
    setIsGenerating(false);
  };

  return (
    <Card className="border-none shadow-lg dark:bg-slate-800">
      <CardHeader className="border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Brain className="w-6 h-6 text-blue-600" />
            Resumen de Clase (IA)
          </CardTitle>
          <Button
            onClick={generateClassSummary}
            disabled={isGenerating || students.length === 0}
            size="sm"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analizando...
              </>
            ) : (
              'Generar Resumen'
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {!summary ? (
          <div className="text-center py-8">
            <Brain className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
              Genera un resumen ejecutivo del estado general de la clase con IA
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Resumen Ejecutivo</h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                {summary.resumen_ejecutivo}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Tendencias Principales</h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                {summary.tendencias}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Fortalezas del Grupo</h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                {summary.fortalezas}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Requiere Atención</h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                {summary.areas_atencion}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-indigo-600" />
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Recomendaciones</h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg">
                {summary.recomendaciones}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}