import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Plus, 
  Search,
  Send,
  User,
  Clock,
  ArrowLeft,
  CheckCircle,
  ThumbsUp,
  Brain,
  Sparkles,
  FileText,
  Loader2
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const categoryColors = {
  "General": "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300",
  "IA en Educación": "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400",
  "Metodología": "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
  "Recursos": "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
  "Evaluación": "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400",
  "Gestión del Aula": "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400"
};

export default function Foros() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategoria, setFilterCategoria] = useState("Todas");
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [newReply, setNewReply] = useState("");
  const [user, setUser] = useState(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false);
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    categoria: "General",
    materia: "",
    nivel: "Todos"
  });

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: topics = [], isLoading: topicsLoading } = useQuery({
    queryKey: ['forumTopics'],
    queryFn: () => base44.entities.ForumTopic.list('-created_date'),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ['forumPosts', selectedTopic?.id],
    queryFn: () => base44.entities.ForumPost.filter({ topic_id: selectedTopic.id }, '-created_date'),
    enabled: !!selectedTopic
  });

  const createTopicMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumTopic.create({
      ...data,
      autor_nombre: user?.full_name,
      respuestas_count: 0,
      created_by: user?.email
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumTopics'] });
      setShowNewTopicForm(false);
      resetForm();
      toast.success('Tema creado correctamente');
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumPost.create({
      ...data,
      autor_nombre: user?.full_name,
      created_by: user?.email
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      if (selectedTopic) {
        await base44.entities.ForumTopic.update(selectedTopic.id, {
          ...selectedTopic,
          respuestas_count: (selectedTopic.respuestas_count || 0) + 1
        });
        queryClient.invalidateQueries({ queryKey: ['forumTopics'] });
      }
      setNewReply("");
      toast.success('Respuesta publicada');
    },
  });

  const updateTopicMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ForumTopic.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumTopics'] });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ForumPost.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
    },
  });

  const resetForm = () => {
    setFormData({
      titulo: "",
      descripcion: "",
      categoria: "General",
      materia: "",
      nivel: "Todos"
    });
  };

  const handleCreateTopic = () => {
    if (!formData.titulo || !formData.descripcion) {
      toast.error('El título y la descripción son obligatorios');
      return;
    }
    createTopicMutation.mutate(formData);
  };

  const handleCreatePost = () => {
    if (!newReply.trim()) {
      toast.error('Escribe un mensaje');
      return;
    }
    createPostMutation.mutate({
      topic_id: selectedTopic.id,
      contenido: newReply
    });
  };

  const markAsResolved = async (postId) => {
    if (!selectedTopic) return;
    
    await updateTopicMutation.mutateAsync({
      id: selectedTopic.id,
      data: {
        ...selectedTopic,
        resuelto: true,
        post_resolucion_id: postId
      }
    });

    await updatePostMutation.mutateAsync({
      id: postId,
      data: posts.find(p => p.id === postId)
    });

    setSelectedTopic({ ...selectedTopic, resuelto: true, post_resolucion_id: postId });
    toast.success('Tema marcado como resuelto');
  };

  const likePost = async (post) => {
    await updatePostMutation.mutateAsync({
      id: post.id,
      data: {
        ...post,
        likes: (post.likes || 0) + 1
      }
    });
  };

  const generateSummary = async () => {
    if (!selectedTopic || posts.length < 3) {
      toast.error('Se necesitan al menos 3 respuestas para generar un resumen');
      return;
    }

    setIsGeneratingSummary(true);
    try {
      const discussionText = `Tema: ${selectedTopic.titulo}\n\nDescripción: ${selectedTopic.descripcion}\n\nRespuestas:\n${posts.map((p, i) => `${i + 1}. ${p.autor_nombre}: ${p.contenido}`).join('\n\n')}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un experto moderador de foros educativos. Analiza la siguiente discusión y genera un resumen conciso y estructurado que capture:

1. Los puntos clave de la discusión
2. Las soluciones o respuestas propuestas
3. Cualquier consenso alcanzado
4. Temas pendientes o preguntas sin resolver

Discusión:
${discussionText}

Genera un resumen claro y útil en español, máximo 200 palabras.`
      });

      await updateTopicMutation.mutateAsync({
        id: selectedTopic.id,
        data: {
          ...selectedTopic,
          resumen_ia: result
        }
      });

      setSelectedTopic({ ...selectedTopic, resumen_ia: result });
      toast.success('Resumen generado correctamente');
    } catch (error) {
      toast.error('Error al generar el resumen');
      console.error(error);
    }
    setIsGeneratingSummary(false);
  };

  const generateAISuggestion = async () => {
    if (!selectedTopic) return;

    setIsGeneratingSuggestion(true);
    try {
      const context = `Tema: ${selectedTopic.titulo}\nDescripción: ${selectedTopic.descripcion}\nCategoría: ${selectedTopic.categoria}\n${selectedTopic.materia ? `Materia: ${selectedTopic.materia}` : ''}\n\nRespuestas previas:\n${posts.map(p => `- ${p.contenido}`).join('\n')}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un asistente pedagógico experto. Basándote en esta discusión del foro educativo, proporciona una respuesta útil y fundamentada que ayude a resolver la pregunta o ampliar la discusión:

${context}

Genera una respuesta profesional, práctica y educativa en español. Incluye ejemplos concretos si es posible.`
      });

      await createPostMutation.mutateAsync({
        topic_id: selectedTopic.id,
        contenido: `🤖 **Sugerencia de IA:**\n\n${result}`,
        autor_nombre: "Asistente IA",
        sugerencia_ia: true,
        created_by: "system"
      });

      toast.success('Sugerencia de IA publicada');
    } catch (error) {
      toast.error('Error al generar la sugerencia');
      console.error(error);
    }
    setIsGeneratingSuggestion(false);
  };

  const filteredTopics = topics.filter(topic => {
    const matchesSearch = topic.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         topic.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategoria = filterCategoria === "Todas" || topic.categoria === filterCategoria;
    return matchesSearch && matchesCategoria;
  });

  if (selectedTopic) {
    return (
      <div className="p-6 lg:p-8">
        <Button
          variant="ghost"
          onClick={() => setSelectedTopic(null)}
          className="mb-6 dark:text-slate-300"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a los foros
        </Button>

        <Card className="border-none shadow-lg mb-6 dark:bg-slate-800">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <CardTitle className="text-2xl dark:text-slate-100">{selectedTopic.titulo}</CardTitle>
                  {selectedTopic.resuelto && (
                    <Badge className="bg-green-600 text-white">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resuelto
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge className={categoryColors[selectedTopic.categoria]}>
                    {selectedTopic.categoria}
                  </Badge>
                  {selectedTopic.nivel !== "Todos" && (
                    <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{selectedTopic.nivel}</Badge>
                  )}
                  {selectedTopic.materia && (
                    <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{selectedTopic.materia}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-3 text-sm text-slate-600 dark:text-slate-400">
                  <User className="w-4 h-4" />
                  <span>{selectedTopic.autor_nombre}</span>
                  <span>•</span>
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(selectedTopic.created_date), "d 'de' MMMM 'a las' HH:mm", { locale: es })}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={generateSummary}
                  disabled={isGeneratingSummary || posts.length < 3}
                  className="dark:border-slate-600 dark:text-slate-300"
                >
                  {isGeneratingSummary ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4 mr-2" />
                  )}
                  Resumir IA
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={generateAISuggestion}
                  disabled={isGeneratingSuggestion}
                  className="dark:border-slate-600 dark:text-slate-300"
                >
                  {isGeneratingSuggestion ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Brain className="w-4 h-4 mr-2" />
                  )}
                  Sugerir IA
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedTopic.descripcion}</p>
            
            {selectedTopic.resumen_ia && (
              <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-900/50">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <h3 className="font-semibold text-purple-900 dark:text-purple-300">Resumen de la Discusión (IA)</h3>
                </div>
                <p className="text-sm text-purple-800 dark:text-purple-300 whitespace-pre-wrap">
                  {selectedTopic.resumen_ia}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Posts */}
        <div className="space-y-4 mb-6">
          {posts.length === 0 ? (
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Sé el primero en responder a este tema
                </p>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => {
              const isSolution = post.id === selectedTopic.post_resolucion_id;
              const isAuthor = selectedTopic.created_by === user?.email;
              
              return (
                <Card 
                  key={post.id} 
                  className={`border-none shadow-md dark:bg-slate-800 ${isSolution ? 'ring-2 ring-green-500 dark:ring-green-600' : ''}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          post.sugerencia_ia 
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500' 
                            : 'bg-gradient-to-br from-blue-500 to-purple-500'
                        }`}>
                          {post.sugerencia_ia ? (
                            <Brain className="w-4 h-4 text-white" />
                          ) : (
                            <span className="text-white font-semibold text-xs">
                              {post.autor_nombre?.charAt(0) || 'U'}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{post.autor_nombre}</p>
                            {isSolution && (
                              <Badge className="bg-green-600 text-white text-xs">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Solución
                              </Badge>
                            )}
                            {post.sugerencia_ia && (
                              <Badge className="bg-purple-600 text-white text-xs">
                                <Sparkles className="w-3 h-3 mr-1" />
                                Sugerencia IA
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {format(new Date(post.created_date), "d 'de' MMMM 'a las' HH:mm", { locale: es })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => likePost(post)}
                          className="dark:text-slate-300"
                        >
                          <ThumbsUp className="w-4 h-4 mr-1" />
                          {post.likes || 0}
                        </Button>
                        {isAuthor && !selectedTopic.resuelto && !isSolution && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markAsResolved(post.id)}
                            className="dark:border-slate-600 dark:text-slate-300"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Marcar solución
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{post.contenido}</p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Reply Form */}
        {!selectedTopic.cerrado && (
          <Card className="border-none shadow-lg dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-lg dark:text-slate-100">Responder</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                placeholder="Escribe tu respuesta..."
                className="h-32 mb-4 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
              <Button
                onClick={handleCreatePost}
                disabled={createPostMutation.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Send className="w-4 h-4 mr-2" />
                Publicar Respuesta
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Foros de Discusión
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Conecta y colabora con otros docentes - potenciado con IA
          </p>
        </div>
        <Button
          onClick={() => setShowNewTopicForm(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nuevo Tema
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar temas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>
            <Select value={filterCategoria} onValueChange={setFilterCategoria}>
              <SelectTrigger className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                <SelectItem value="Todas">Todas las categorías</SelectItem>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="IA en Educación">IA en Educación</SelectItem>
                <SelectItem value="Metodología">Metodología</SelectItem>
                <SelectItem value="Recursos">Recursos</SelectItem>
                <SelectItem value="Evaluación">Evaluación</SelectItem>
                <SelectItem value="Gestión del Aula">Gestión del Aula</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Topics List */}
      {topicsLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : filteredTopics.length === 0 ? (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-12 text-center">
            <MessageCircle className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              {searchTerm || filterCategoria !== "Todas"
                ? "No se encontraron temas con esos filtros"
                : "Aún no hay temas de discusión"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTopics.map((topic) => (
            <Card 
              key={topic.id} 
              className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer dark:bg-slate-800"
              onClick={() => setSelectedTopic(topic)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-xl dark:text-slate-100">{topic.titulo}</CardTitle>
                      {topic.resuelto && (
                        <Badge className="bg-green-600 text-white">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Resuelto
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
                      {topic.descripcion}
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <Badge className={categoryColors[topic.categoria]}>
                        {topic.categoria}
                      </Badge>
                      {topic.nivel !== "Todos" && (
                        <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{topic.nivel}</Badge>
                      )}
                      {topic.materia && (
                        <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{topic.materia}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {topic.respuestas_count || 0}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">respuestas</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <User className="w-4 h-4" />
                  <span>{topic.autor_nombre}</span>
                  <span>•</span>
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(topic.created_date), "d 'de' MMMM", { locale: es })}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* New Topic Dialog */}
      <Dialog open={showNewTopicForm} onOpenChange={setShowNewTopicForm}>
        <DialogContent className="max-w-2xl dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-slate-100">Crear Nuevo Tema</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="dark:text-slate-300">Título *</Label>
              <Input
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="¿Sobre qué quieres discutir?"
                className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label className="dark:text-slate-300">Descripción *</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe tu tema con más detalle..."
                className="mt-1 h-32 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="dark:text-slate-300">Categoría</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="IA en Educación">IA en Educación</SelectItem>
                    <SelectItem value="Metodología">Metodología</SelectItem>
                    <SelectItem value="Recursos">Recursos</SelectItem>
                    <SelectItem value="Evaluación">Evaluación</SelectItem>
                    <SelectItem value="Gestión del Aula">Gestión del Aula</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="dark:text-slate-300">Nivel (opcional)</Label>
                <Select
                  value={formData.nivel}
                  onValueChange={(value) => setFormData({ ...formData, nivel: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Todos">Todos</SelectItem>
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Superior">Superior</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="dark:text-slate-300">Materia (opcional)</Label>
              <Input
                value={formData.materia}
                onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                placeholder="Materia relacionada"
                className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowNewTopicForm(false)} className="dark:border-slate-600 dark:text-slate-300">
                Cancelar
              </Button>
              <Button onClick={handleCreateTopic} disabled={createTopicMutation.isPending}>
                Crear Tema
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}