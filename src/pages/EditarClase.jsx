import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Save, 
  Users, 
  MessageSquare,
  ArrowLeft,
  User,
  Send,
  X
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function EditarClase() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const lessonId = searchParams.get('id');
  
  const [user, setUser] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [editingField, setEditingField] = useState(null);
  const [formData, setFormData] = useState({
    titulo: "",
    materia: "",
    nivel: "Secundaria",
    duracion: "",
    objetivos: "",
    contenido: "",
    actividades: "",
    recursos_necesarios: "",
    evaluacion: ""
  });

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Cargar plan de clase
  const { data: lesson } = useQuery({
    queryKey: ['lessonPlan', lessonId],
    queryFn: async () => {
      const lessons = await base44.entities.LessonPlan.filter({ id: lessonId });
      return lessons[0];
    },
    enabled: !!lessonId,
  });

  // Cargar editores activos
  const { data: activeEditors = [] } = useQuery({
    queryKey: ['lessonEditors', lessonId],
    queryFn: async () => {
      const editors = await base44.entities.LessonPlanEdit.filter({ lesson_plan_id: lessonId });
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      return editors.filter(e => new Date(e.last_activity) > fiveMinutesAgo);
    },
    enabled: !!lessonId,
    refetchInterval: 3000, // Poll cada 3 segundos
  });

  // Cargar mensajes de chat
  const { data: chatMessages = [] } = useQuery({
    queryKey: ['lessonChat', lessonId],
    queryFn: () => base44.entities.LessonPlanChat.filter({ lesson_plan_id: lessonId }, '-created_date'),
    enabled: !!lessonId,
    refetchInterval: 2000,
  });

  // Actualizar presencia
  const updatePresenceMutation = useMutation({
    mutationFn: async ({ field }) => {
      // Buscar si ya existe registro de presencia
      const existing = await base44.entities.LessonPlanEdit.filter({
        lesson_plan_id: lessonId,
        editor_email: user?.email
      });
      
      if (existing.length > 0) {
        return base44.entities.LessonPlanEdit.update(existing[0].id, {
          last_activity: new Date().toISOString(),
          editing_field: field
        });
      } else {
        return base44.entities.LessonPlanEdit.create({
          lesson_plan_id: lessonId,
          editor_email: user?.email,
          editor_nombre: user?.full_name,
          last_activity: new Date().toISOString(),
          editing_field: field
        });
      }
    },
  });

  // Guardar cambios
  const saveMutation = useMutation({
    mutationFn: (data) => base44.entities.LessonPlan.update(lessonId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonPlan', lessonId] });
      toast.success('Cambios guardados');
    },
  });

  // Enviar mensaje de chat
  const sendMessageMutation = useMutation({
    mutationFn: (message) => base44.entities.LessonPlanChat.create({
      lesson_plan_id: lessonId,
      autor_email: user?.email,
      autor_nombre: user?.full_name,
      mensaje: message
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonChat', lessonId] });
      setChatMessage("");
    },
  });

  // Cargar datos del plan de clase
  useEffect(() => {
    if (lesson) {
      setFormData({
        titulo: lesson.titulo || "",
        materia: lesson.materia || "",
        nivel: lesson.nivel || "Secundaria",
        duracion: lesson.duracion || "",
        objetivos: lesson.objetivos || "",
        contenido: lesson.contenido || "",
        actividades: lesson.actividades || "",
        recursos_necesarios: lesson.recursos_necesarios || "",
        evaluacion: lesson.evaluacion || ""
      });
    }
  }, [lesson]);

  // Actualizar presencia cada 30 segundos
  useEffect(() => {
    if (!user || !lessonId) return;
    
    const interval = setInterval(() => {
      updatePresenceMutation.mutate({ field: editingField });
    }, 30000);

    return () => clearInterval(interval);
  }, [user, lessonId, editingField]);

  const handleFieldFocus = (fieldName) => {
    setEditingField(fieldName);
    updatePresenceMutation.mutate({ field: fieldName });
  };

  const handleFieldChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = () => {
    saveMutation.mutate(formData);
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    sendMessageMutation.mutate(chatMessage);
  };

  const getFieldEditor = (fieldName) => {
    return activeEditors.find(e => 
      e.editing_field === fieldName && e.editor_email !== user?.email
    );
  };

  if (!lessonId) {
    return (
      <div className="p-6 lg:p-8">
        <p className="text-slate-600 dark:text-slate-400">No se especificó un plan de clase</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(createPageUrl("MisClases"))}
              className="dark:text-slate-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {formData.titulo || "Editando clase..."}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Presence indicators */}
            <div className="flex items-center gap-2">
              {activeEditors.map((editor, idx) => (
                <div key={editor.id} className="flex items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${
                    idx === 0 ? 'bg-blue-500' :
                    idx === 1 ? 'bg-green-500' :
                    idx === 2 ? 'bg-purple-500' :
                    'bg-orange-500'
                  }`}>
                    {editor.editor_nombre?.charAt(0) || 'U'}
                  </div>
                </div>
              ))}
              {activeEditors.length > 0 && (
                <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-300">
                  <Users className="w-3 h-3 mr-1" />
                  {activeEditors.length}
                </Badge>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowChat(!showChat)}
              className="dark:border-slate-600 dark:text-slate-300"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat
            </Button>
            
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="dark:bg-slate-800">
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label className="dark:text-slate-300">Título *</Label>
                  <Input
                    value={formData.titulo}
                    onChange={(e) => handleFieldChange('titulo', e.target.value)}
                    onFocus={() => handleFieldFocus('titulo')}
                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                  {getFieldEditor('titulo') && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      {getFieldEditor('titulo').editor_nombre} está editando este campo
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="dark:text-slate-300">Materia *</Label>
                    <Input
                      value={formData.materia}
                      onChange={(e) => handleFieldChange('materia', e.target.value)}
                      onFocus={() => handleFieldFocus('materia')}
                      className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <Label className="dark:text-slate-300">Duración</Label>
                    <Input
                      value={formData.duracion}
                      onChange={(e) => handleFieldChange('duracion', e.target.value)}
                      onFocus={() => handleFieldFocus('duracion')}
                      className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <Label className="dark:text-slate-300">Objetivos</Label>
                  <Textarea
                    value={formData.objetivos}
                    onChange={(e) => handleFieldChange('objetivos', e.target.value)}
                    onFocus={() => handleFieldFocus('objetivos')}
                    className="mt-1 h-32 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                  {getFieldEditor('objetivos') && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      {getFieldEditor('objetivos').editor_nombre} está editando
                    </p>
                  )}
                </div>

                <div>
                  <Label className="dark:text-slate-300">Contenido</Label>
                  <Textarea
                    value={formData.contenido}
                    onChange={(e) => handleFieldChange('contenido', e.target.value)}
                    onFocus={() => handleFieldFocus('contenido')}
                    className="mt-1 h-32 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                  {getFieldEditor('contenido') && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      {getFieldEditor('contenido').editor_nombre} está editando
                    </p>
                  )}
                </div>

                <div>
                  <Label className="dark:text-slate-300">Actividades</Label>
                  <Textarea
                    value={formData.actividades}
                    onChange={(e) => handleFieldChange('actividades', e.target.value)}
                    onFocus={() => handleFieldFocus('actividades')}
                    className="mt-1 h-32 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                  {getFieldEditor('actividades') && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                      {getFieldEditor('actividades').editor_nombre} está editando
                    </p>
                  )}
                </div>

                <div>
                  <Label className="dark:text-slate-300">Recursos Necesarios</Label>
                  <Textarea
                    value={formData.recursos_necesarios}
                    onChange={(e) => handleFieldChange('recursos_necesarios', e.target.value)}
                    onFocus={() => handleFieldFocus('recursos_necesarios')}
                    className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                </div>

                <div>
                  <Label className="dark:text-slate-300">Evaluación</Label>
                  <Textarea
                    value={formData.evaluacion}
                    onChange={(e) => handleFieldChange('evaluacion', e.target.value)}
                    onFocus={() => handleFieldFocus('evaluacion')}
                    className="mt-1 h-24 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Chat sidebar */}
        {showChat && (
          <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">Chat colaborativo</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowChat(false)}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                  No hay mensajes aún
                </p>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex gap-2 ${msg.autor_email === user?.email ? 'justify-end' : 'justify-start'}`}>
                    {msg.autor_email !== user?.email && (
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {msg.autor_nombre?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div className={`max-w-[70%] ${msg.autor_email === user?.email ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'} rounded-lg px-3 py-2`}>
                      {msg.autor_email !== user?.email && (
                        <p className="text-xs font-semibold mb-1">{msg.autor_nombre}</p>
                      )}
                      <p className="text-sm">{msg.mensaje}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {format(new Date(msg.created_date), 'HH:mm', { locale: es })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex gap-2">
                <Input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Escribe un mensaje..."
                  className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim() || sendMessageMutation.isPending}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}