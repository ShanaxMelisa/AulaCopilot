import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function QuickFeedbackWidget() {
  const navigate = useNavigate();
  const [studentWork, setStudentWork] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeFast = async () => {
    if (!studentWork.trim()) {
      toast.error('Pega el trabajo del estudiante');
      return;
    }

    setIsAnalyzing(true);
    try {
      const prompt = `Como docente experto, analiza rápidamente este trabajo de estudiante y proporciona feedback constructivo:

TRABAJO DEL ESTUDIANTE:
${studentWork}

Proporciona un análisis conciso con:
1. Evaluación general (1-2 líneas)
2. Principal fortaleza identificada
3. Principal error o área de mejora
4. Una sugerencia específica de mejora

Sé directo, constructivo y útil para el docente.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            evaluacion: { type: "string" },
            fortaleza: { type: "string" },
            error_principal: { type: "string" },
            sugerencia: { type: "string" }
          }
        }
      });

      setFeedback(result);
      toast.success('Análisis completado');
    } catch (error) {
      toast.error('Error al analizar');
      console.error(error);
    }
    setIsAnalyzing(false);
  };

  return (
    <Card className="border-none shadow-lg dark:bg-slate-800">
      <CardHeader className="border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            Revisión Rápida con IA
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(createPageUrl("RetroalimentacionIA"))}
            className="dark:text-slate-300"
          >
            Análisis completo <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <Textarea
            placeholder="Pega aquí el trabajo del estudiante (ensayo, respuesta, ejercicio, etc.)..."
            value={studentWork}
            onChange={(e) => setStudentWork(e.target.value)}
            className="h-32 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 text-sm"
          />
          
          <Button
            onClick={analyzeFast}
            disabled={isAnalyzing}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analizando...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Analizar Ahora
              </>
            )}
          </Button>

          {feedback && (
            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-700 max-h-[400px] overflow-y-auto">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">Evaluación:</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{feedback.evaluacion}</p>
              </div>
              
              <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                <p className="text-xs font-semibold text-green-900 dark:text-green-300 mb-1">Fortaleza:</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{feedback.fortaleza}</p>
              </div>
              
              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                <p className="text-xs font-semibold text-orange-900 dark:text-orange-300 mb-1">Error Principal:</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{feedback.error_principal}</p>
              </div>
              
              <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                <p className="text-xs font-semibold text-purple-900 dark:text-purple-300 mb-1">Sugerencia:</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{feedback.sugerencia}</p>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full dark:border-slate-600 dark:text-slate-300"
                onClick={() => navigate(createPageUrl("RetroalimentacionIA"))}
              >
                Ver análisis detallado
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}