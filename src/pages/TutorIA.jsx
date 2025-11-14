import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Send,
  Bot,
  User,
  Star,
  Loader2,
  BookOpen,
  Lightbulb,
  ClipboardCheck,
  MessageCircle
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const tipoConsultaIcons = {
  "Pregunta": MessageCircle,
  "Explicación": BookOpen,
  "Ejercicio": Lightbulb,
  "Retroalimentación": ClipboardCheck
};

export default function TutorIA() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [pregunta, setPregunta] = useState("");
  const [tipoConsulta, setTipoConsulta] = useState("Pregunta");
  const [materia, setMateria] = useState("");
  const [nivel, setNivel] = useState("Secundaria");
  const [isLoading, setIsLoading] = useState(false);
  const [conversacion, setConversacion] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['tutorSessions'],
    queryFn: () => base44.entities.TutorSession.list('-created_date'),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => base44.entities.TutorSession.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tutorSessions'] });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversacion]);

  const handleSubmit = async () => {
    if (!pregunta.trim()) {
      toast.error('Escribe tu pregunta o consulta');
      return;
    }

    if (!materia) {
      toast.error('Selecciona una materia');
      return;
    }

    setIsLoading(true);
    const nuevaPregunta = {
      tipo: "pregunta",
      contenido: pregunta,
      timestamp: new Date()
    };
    
    setConversacion(prev => [...prev, nuevaPregunta]);
    setPregunta("");

    try {
      const prompt = construirPrompt(tipoConsulta, pregunta, materia, nivel);
      
      const resultado = await base44.integrations.Core.InvokeLLM({
        prompt
      });

      const nuevaRespuesta = {
        tipo: "respuesta",
        contenido: resultado,
        timestamp: new Date()
      };

      setConversacion(prev => [...prev, nuevaRespuesta]);

      // Guardar en historial
      saveMutation.mutate({
        estudiante_nombre: user?.full_name || "Estudiante",
        materia,
        nivel,
        pregunta: nuevaPregunta.contenido,
        respuesta_ia: resultado,
        tipo_consulta: tipoConsulta
      });

    } catch (error) {
      toast.error('Error al obtener respuesta. Inténtalo de nuevo.');
      console.error(error);
    }
    
    setIsLoading(false);
  };

  const construirPrompt = (tipo, pregunta, materia, nivel) => {
    const contextoPorTipo = {
      "Pregunta": `Eres un tutor educativo experto. Un estudiante de ${nivel} en ${materia} tiene una pregunta. Responde de manera clara, educativa y apropiada para su nivel.`,
      "Explicación": `Eres un tutor educativo experto. Un estudiante de ${nivel} en ${materia} necesita que le expliques un concepto. Usa ejemplos, analogías y un lenguaje apropiado para su nivel. Divide la explicación en pasos claros.`,
      "Ejercicio": `Eres un tutor educativo experto. Un estudiante de ${nivel} en ${materia} está trabajando en un ejercicio y necesita una pista. NO le des la respuesta completa, solo pistas que le ayuden a pensar y resolver por sí mismo.`,
      "Retroalimentación": `Eres un tutor educativo experto. Un estudiante de ${nivel} en ${materia} te muestra su trabajo. Proporciona retroalimentación constructiva, señala lo que está bien, identifica áreas de mejora y sugiere cómo puede mejorar.`
    };

    return `${contextoPorTipo[tipo]}

Pregunta/Consulta del estudiante:
${pregunta}

Proporciona una respuesta educativa, motivadora y apropiada. Usa un tono amigable pero profesional.`;
  };

  const valorarRespuesta = (sessionId, rating) => {
    // Aquí se podría actualizar la valoración en la base de datos
    toast.success('¡Gracias por tu valoración!');
  };

  const IconoTipo = tipoConsultaIcons[tipoConsulta];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2 flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
            <Bot className="w-7 h-7 text-white" />
          </div>
          Tutor IA
        </h1>
        <p className="text-slate-600 text-lg">
          Asistencia personalizada las 24 horas para tus estudios
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chat Area */}
        <Card className="lg:col-span-2 border-none shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              Conversación con el Tutor
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Messages */}
            <div className="space-y-4 mb-6 h-96 overflow-y-auto">
              {conversacion.length === 0 ? (
                <div className="text-center py-12">
                  <Bot className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 mb-2">
                    ¡Hola! Soy tu tutor virtual. Estoy aquí para ayudarte.
                  </p>
                  <p className="text-sm text-slate-400">
                    Selecciona el tipo de ayuda que necesitas y escribe tu pregunta
                  </p>
                </div>
              ) : (
                conversacion.map((mensaje, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${mensaje.tipo === "pregunta" ? "justify-end" : "justify-start"}`}
                  >
                    {mensaje.tipo === "respuesta" && (
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        mensaje.tipo === "pregunta"
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-900"
                      }`}
                    >
                      {mensaje.tipo === "pregunta" ? (
                        <p className="text-sm">{mensaje.contenido}</p>
                      ) : (
                        <ReactMarkdown 
                          className="text-sm prose prose-sm max-w-none"
                          components={{
                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                            ul: ({ children }) => <ul className="list-disc ml-4 mb-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal ml-4 mb-2">{children}</ol>,
                            li: ({ children }) => <li className="mb-1">{children}</li>,
                            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                          }}
                        >
                          {mensaje.contenido}
                        </ReactMarkdown>
                      )}
                    </div>
                    {mensaje.tipo === "pregunta" && (
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-slate-100 rounded-2xl px-4 py-3">
                    <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <Select value={tipoConsulta} onValueChange={setTipoConsulta}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pregunta">Pregunta</SelectItem>
                    <SelectItem value="Explicación">Explicación</SelectItem>
                    <SelectItem value="Ejercicio">Ejercicio</SelectItem>
                    <SelectItem value="Retroalimentación">Retroalimentación</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={nivel} onValueChange={setNivel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Superior">Superior</SelectItem>
                  </SelectContent>
                </Select>

                <input
                  type="text"
                  placeholder="Materia"
                  value={materia}
                  onChange={(e) => setMateria(e.target.value)}
                  className="px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div className="flex gap-2">
                <Textarea
                  value={pregunta}
                  onChange={(e) => setPregunta(e.target.value)}
                  placeholder="Escribe tu pregunta o consulta..."
                  className="flex-1 min-h-[60px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <IconoTipo className="w-4 h-4 text-slate-400" />
                <p className="text-xs text-slate-500">
                  {tipoConsulta === "Pregunta" && "Haz cualquier pregunta sobre el tema"}
                  {tipoConsulta === "Explicación" && "Pide que te expliquen un concepto difícil"}
                  {tipoConsulta === "Ejercicio" && "Solicita pistas para resolver un ejercicio"}
                  {tipoConsulta === "Retroalimentación" && "Comparte tu trabajo para recibir comentarios"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Estadísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Consultas realizadas</span>
                <span className="font-bold text-xl">{sessions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Preguntas</span>
                <span className="font-semibold">{sessions.filter(s => s.tipo_consulta === "Pregunta").length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Explicaciones</span>
                <span className="font-semibold">{sessions.filter(s => s.tipo_consulta === "Explicación").length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Ejercicios</span>
                <span className="font-semibold">{sessions.filter(s => s.tipo_consulta === "Ejercicio").length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Recent Sessions */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Consultas Recientes</CardTitle>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  Aún no hay consultas
                </p>
              ) : (
                <div className="space-y-3">
                  {sessions.slice(0, 5).map((session) => {
                    const Icon = tipoConsultaIcons[session.tipo_consulta];
                    return (
                      <div key={session.id} className="p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-start gap-2 mb-1">
                          <Icon className="w-4 h-4 text-purple-600 mt-0.5" />
                          <p className="text-sm font-medium text-slate-900 line-clamp-2">
                            {session.pregunta}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {session.materia}
                          </Badge>
                          <span className="text-xs text-slate-500">
                            {format(new Date(session.created_date), "dd/MM", { locale: es })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-purple-600" />
                Consejos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-700 space-y-2">
                <li>• Sé específico en tus preguntas</li>
                <li>• Incluye contexto sobre lo que estás estudiando</li>
                <li>• Si no entiendes algo, pide que lo expliquen de otra manera</li>
                <li>• Practica primero antes de pedir respuestas</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}