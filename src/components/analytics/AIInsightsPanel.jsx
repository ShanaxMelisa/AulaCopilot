import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  TrendingUp, 
  Lightbulb,
  Brain,
  Target,
  CheckCircle2,
  XCircle
} from "lucide-react";

const riskColors = {
  "Crítico": "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800",
  "Alto": "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-300 dark:border-orange-800",
  "Medio": "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-800",
  "Bajo": "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-800"
};

const riskIcons = {
  "Crítico": XCircle,
  "Alto": AlertTriangle,
  "Medio": AlertTriangle,
  "Bajo": CheckCircle2
};

export default function AIInsightsPanel({ insights = [], onViewStudent }) {
  const riskInsights = insights.filter(i => i.tipo_analisis === "Riesgo de Abandono");
  const patternInsights = insights.filter(i => i.tipo_analisis === "Patrón de Aprendizaje");
  const interventionInsights = insights.filter(i => i.tipo_analisis === "Intervención Temprana");

  const highRiskStudents = riskInsights.filter(i => i.nivel_riesgo === "Alto" || i.nivel_riesgo === "Crítico");

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">En Riesgo</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">{highRiskStudents.length}</p>
              </div>
              <AlertTriangle className="w-12 h-12 text-red-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Patrones Identificados</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{patternInsights.length}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Intervenciones</p>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{interventionInsights.length}</p>
              </div>
              <Lightbulb className="w-12 h-12 text-purple-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* High Risk Students */}
      {highRiskStudents.length > 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-5 h-5" />
              Estudiantes en Riesgo Alto/Crítico - Acción Inmediata
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {highRiskStudents.map((insight) => {
                const RiskIcon = riskIcons[insight.nivel_riesgo];
                return (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-lg border-2 ${riskColors[insight.nivel_riesgo]}`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <RiskIcon className="w-6 h-6" />
                        <div>
                          <h4 className="font-semibold text-lg">{insight.estudiante_nombre}</h4>
                          <Badge className={`${riskColors[insight.nivel_riesgo]} border-0`}>
                            Riesgo {insight.nivel_riesgo}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewStudent(insight.estudiante_id)}
                        className="dark:border-slate-600 dark:text-slate-300"
                      >
                        Ver Estudiante
                      </Button>
                    </div>
                    
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium mb-1">📊 Factores Clave:</p>
                        <p className="whitespace-pre-wrap">{insight.factores_clave}</p>
                      </div>
                      
                      <div>
                        <p className="font-medium mb-1">🔮 Predicción:</p>
                        <p className="whitespace-pre-wrap">{insight.prediccion}</p>
                      </div>
                      
                      <div>
                        <p className="font-medium mb-1">💡 Intervenciones Sugeridas:</p>
                        <p className="whitespace-pre-wrap">{insight.intervenciones_sugeridas}</p>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <Brain className="w-4 h-4" />
                        <span>Confianza del análisis: {insight.confianza_analisis}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Learning Patterns */}
      {patternInsights.length > 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 dark:text-slate-100">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Patrones de Aprendizaje Identificados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {patternInsights.map((insight) => (
                <div
                  key={insight.id}
                  className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-900/30"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100">{insight.estudiante_nombre}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewStudent(insight.estudiante_id)}
                      className="h-8 text-xs dark:text-slate-300"
                    >
                      Ver
                    </Button>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="font-medium text-blue-700 dark:text-blue-400 mb-1">🎯 Patrón:</p>
                      <p className="text-slate-700 dark:text-slate-300">{insight.patron_identificado}</p>
                    </div>
                    <div>
                      <p className="font-medium text-blue-700 dark:text-blue-400 mb-1">💡 Recomendación:</p>
                      <p className="text-slate-700 dark:text-slate-300">{insight.intervenciones_sugeridas}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Early Interventions */}
      {interventionInsights.length > 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 dark:text-slate-100">
              <Lightbulb className="w-5 h-5 text-purple-500" />
              Intervenciones Tempranas Sugeridas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {interventionInsights.map((insight) => (
                <div
                  key={insight.id}
                  className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-lg border border-purple-200 dark:border-purple-900/30"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100">{insight.estudiante_nombre}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewStudent(insight.estudiante_id)}
                      className="dark:border-slate-600 dark:text-slate-300"
                    >
                      <Target className="w-4 h-4 mr-1" />
                      Actuar
                    </Button>
                  </div>
                  <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    <p className="whitespace-pre-wrap">{insight.intervenciones_sugeridas}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {insights.length === 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-12 text-center">
            <Brain className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              No hay insights generados aún
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}