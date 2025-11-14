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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  MessageCircle, 
  Plus, 
  Search,
  Send,
  User,
  Clock,
  ArrowLeft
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
  "General": "bg-slate-100 text-slate-700",
  "IA en Educación": "bg-purple-100 text-purple-700",
  "Metodología": "bg-blue-100 text-blue-700",
  "Recursos": "bg-green-100 text-green-700",
  "Evaluación": "bg-orange-100 text-orange-700",
  "Gestión del Aula": "bg-pink-100 text-pink-700"
};

export default function Foros() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategoria, setFilterCategoria] = useState("Todas");
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [newReply, setNewReply] = useState("");
  const [user, setUser] = useState(null);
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
      respuestas_count: 0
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
      autor_nombre: user?.full_name
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      // Actualizar contador de respuestas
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
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a los foros
        </Button>

        <Card className="border-none shadow-lg mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-3">{selectedTopic.titulo}</CardTitle>
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge className={categoryColors[selectedTopic.categoria]}>
                    {selectedTopic.categoria}
                  </Badge>
                  {selectedTopic.nivel !== "Todos" && (
                    <Badge variant="outline">{selectedTopic.nivel}</Badge>
                  )}
                  {selectedTopic.materia && (
                    <Badge variant="outline">{selectedTopic.materia}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-3 text-sm text-slate-600">
                  <User className="w-4 h-4" />
                  <span>{selectedTopic.autor_nombre}</span>
                  <span>•</span>
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(selectedTopic.created_date), "d 'de' MMMM 'a las' HH:mm", { locale: es })}</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 whitespace-pre-wrap">{selectedTopic.descripcion}</p>
          </CardContent>
        </Card>

        {/* Posts */}
        <div className="space-y-4 mb-6">
          {posts.length === 0 ? (
            <Card className="border-none shadow-lg">
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">
                  Sé el primero en responder a este tema
                </p>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className="border-none shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-xs">
                        {post.autor_nombre?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{post.autor_nombre}</p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(post.created_date), "d 'de' MMMM 'a las' HH:mm", { locale: es })}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 whitespace-pre-wrap">{post.contenido}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Reply Form */}
        {!selectedTopic.cerrado && (
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Responder</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                placeholder="Escribe tu respuesta..."
                className="h-32 mb-4"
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
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
            Foros de Discusión
          </h1>
          <p className="text-slate-600 text-lg">
            Conecta y colabora con otros docentes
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
      <Card className="border-none shadow-lg mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar temas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategoria} onValueChange={setFilterCategoria}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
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
        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">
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
              className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => setSelectedTopic(topic)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">{topic.titulo}</CardTitle>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                      {topic.descripcion}
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <Badge className={categoryColors[topic.categoria]}>
                        {topic.categoria}
                      </Badge>
                      {topic.nivel !== "Todos" && (
                        <Badge variant="outline">{topic.nivel}</Badge>
                      )}
                      {topic.materia && (
                        <Badge variant="outline">{topic.materia}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-slate-900">
                      {topic.respuestas_count || 0}
                    </div>
                    <div className="text-xs text-slate-500">respuestas</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-slate-600">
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Tema</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="¿Sobre qué quieres discutir?"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Descripción *</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe tu tema con más detalle..."
                className="mt-1 h-32"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Categoría</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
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
                <Label>Nivel (opcional)</Label>
                <Select
                  value={formData.nivel}
                  onValueChange={(value) => setFormData({ ...formData, nivel: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todos">Todos</SelectItem>
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Superior">Superior</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Materia (opcional)</Label>
              <Input
                value={formData.materia}
                onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                placeholder="Materia relacionada"
                className="mt-1"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowNewTopicForm(false)}>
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