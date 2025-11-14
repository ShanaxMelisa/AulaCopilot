import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, Users, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function CommonStrugglesCard({ students, aiInsights }) {
  const navigate = useNavigate();
  const [struggles, setStruggles] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeCommonStruggles = async () => {
    setIsAnalyzing(true);
    try {
      const strugglingStudents = students.filter(s => (s.progreso || 0) < 60);
      
      const studentsData = strugglingStudents.slice(0, 15).map(s => ({
        nombre: s.nombre_completo,
        progreso: s.progreso || 0,
        materia: s.materia,
        notas: s.notas || "Sin notas",
        nivel: s.nivel
      }));

      const insightsData = aiInsights.slice(0, 10).map(i => ({
        estudiante: i.estudiante_nombre,
        factores: i.factores_clave,
        patron: i.patron_identificado
      }));

      const prompt = `Como especialista en diagnóstico pedagógico, identifica patrones comunes de dificultad en el grupo:

ESTUDIANTES CON DIFICULTADES (${strugglingStudents.length} de ${students.length}):
${JSON.stringify(studentsData, null, 2)}

INSIGHTS IA PREVIOS:
${JSON.stringify(insightsData, null, 2)}

Identifica y categoriza:
1. Los 3-5 problemas más comunes que afectan al grupo
2. Para cada problema: cuántos estudiantes afecta, gravedad, y causas probable
3. Patrones de dificultad recurrentes (conceptuales, metodológicos, motivacionales)
4. Áreas curriculares específicas con mayores dificultades

Proporciona información clara y accionable para el docente.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            problemas_comunes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  problema: { type: "string" },
                  estudiantes_afectados: { type: "number" },
                  gravedad: { type: "string" },
                  causas: { type: "string" }
                }
              }
            },
            patrones_recurrentes: { type: "string" },
            areas_criticas: { type: "string" }
          }
        }
      });

      setStruggles(result);
      toast.success('Análisis completado');
    } catch (error) {
      toast.error('Error al analizar dificultades');
      console.error(error);
    }
    setIsAnalyzing(false);
  };

  const handleQuickAction = (actionType) => {
    if (actionType === 'remedial') {
      navigate(createPageUrl("ActividadesDiferenciadas") + "?nivel_rendimiento=Bajo");
    } else if (actionType === 'enrichment') {
      navigate(createPageUrl("ActividadesDiferenciadas") + "?nivel_rendimiento=Alto");
    }
  };

  return (
    <Card className="border-none shadow-lg dark:bg-slate-800">
      <CardHeader className="border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-orange-600" />
            Dificultades Comunes
          </CardTitle>
          <Button
            onClick={analyzeCommonStruggles}
            disabled={isAnalyzing || students.length === 0}
            size="sm"
            variant="outline"
            className="dark:border-slate-600 dark:text-slate-300"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analizando...
              </>
            ) : (
              'Identificar'
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {!struggles ? (
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
              Identifica automáticamente los problemas comunes que afectan al grupo
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-3">Problemas Identificados:</h4>
              {struggles.problemas_comunes?.map((problema, idx) => (
                <div key={idx} className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-900/50">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h5 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                        {problema.problema}
                      </h5>
                      <div className="flex gap-2 mb-2">
                        <Badge className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs">
                          <Users className="w-3 h-3 mr-1" />
                          {problema.estudiantes_afectados} estudiantes
                        </Badge>
                        <Badge className={
                          problema.gravedad === "Alta" || problema.gravedad === "Crítica" 
                            ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs"
                            : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs"
                        }>
                          {problema.gravedad}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                        {problema.causas}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="w-full mt-3 bg-orange-600 hover:bg-orange-700 text-white"
                    onClick={() => handleQuickAction('remedial')}
                  >
                    Generar Actividades de Refuerzo
                  </Button>
                </div>
              ))}
            </div>

            {struggles.patrones_recurrentes && (
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-2 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  Patrones Recurrentes
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  {struggles.patrones_recurrentes}
                </p>
              </div>
            )}

            {struggles.areas_criticas && (
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-2">Áreas Críticas</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg">
                  {struggles.areas_criticas}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-3">Acciones Rápidas:</h4>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="dark:border-slate-600 dark:text-slate-300"
                  onClick={() => handleQuickAction('remedial')}
                >
                  Actividades de Refuerzo
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="dark:border-slate-600 dark:text-slate-300"
                  onClick={() => handleQuickAction('enrichment')}
                >
                  Actividades de Extensión
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}