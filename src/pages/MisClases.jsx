import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Calendar, 
  BookOpen, 
  Sparkles, 
  Search,
  Eye,
  Trash2,
  Share2,
  Users,
  Copy,
  Edit
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function MisClases() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterNivel, setFilterNivel] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [activeTab, setActiveTab] = useState("mis-clases");
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: lessonPlans = [], isLoading } = useQuery({
    queryKey: ['lessonPlans'],
    queryFn: () => base44.entities.LessonPlan.list('-created_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LessonPlan.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonPlans'] });
      toast.success('Clase eliminada correctamente');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.LessonPlan.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonPlans'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.LessonPlan.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessonPlans'] });
      toast.success('Clase copiada correctamente');
    },
  });

  const toggleCompartir = (lesson) => {
    updateMutation.mutate({
      id: lesson.id,
      data: {
        ...lesson,
        compartida: !lesson.compartida,
        autor_nombre: user?.full_name
      }
    });
    toast.success(lesson.compartida ? 'Clase dejó de compartirse' : 'Clase compartida con la comunidad');
  };

  const copiarClase = (lesson) => {
    const nuevaClase = {
      ...lesson,
      titulo: `${lesson.titulo} (Copia)`,
      compartida: false,
      estado: "Borrador",
      copiada_de_id: lesson.id
    };
    delete nuevaClase.id;
    delete nuevaClase.created_date;
    delete nuevaClase.updated_date;
    delete nuevaClase.created_by;
    createMutation.mutate(nuevaClase);
  };

  const misClases = lessonPlans.filter(l => l.created_by === user?.email);
  const clasesCompartidas = lessonPlans.filter(l => l.compartida && l.created_by !== user?.email);

  const filterLessons = (lessonList) => {
    return lessonList.filter(lesson => {
      const matchesSearch = lesson.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lesson.materia.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesNivel = filterNivel === "Todos" || lesson.nivel === filterNivel;
      const matchesEstado = filterEstado === "Todos" || lesson.estado === filterEstado;
      return matchesSearch && matchesNivel && matchesEstado;
    });
  };

  const LessonCard = ({ lesson, showShareButton = false, showCopyButton = false }) => {
    const isMine = lesson.created_by === user?.email;
    
    return (
      <Card className="border-none shadow-lg hover:shadow-xl transition-shadow dark:bg-slate-800">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between mb-2">
            <Badge className={
              lesson.estado === 'Completada' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
              lesson.estado === 'En Progreso' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
              lesson.estado === 'Planificada' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
              'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }>
              {lesson.estado}
            </Badge>
            <div className="flex gap-1">
              {lesson.generada_con_ia && (
                <Sparkles className="w-4 h-4 text-purple-500" />
              )}
              {lesson.compartida && (
                <Badge className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 ml-1">
                  <Users className="w-3 h-3 mr-1" />
                  Compartida
                </Badge>
              )}
            </div>
          </div>
          <CardTitle className="text-lg line-clamp-2 dark:text-slate-100">
            {lesson.titulo}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <BookOpen className="w-4 h-4" />
              <span>{lesson.materia}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Calendar className="w-4 h-4" />
              <span>{lesson.nivel} • {lesson.duracion}</span>
            </div>
            {lesson.autor_nombre && !isMine && (
              <p className="text-xs text-slate-500 dark:text-slate-400">Por: {lesson.autor_nombre}</p>
            )}
            {lesson.copiada_de_id && (
              <Badge variant="outline" className="text-xs dark:border-slate-600 dark:text-slate-400">Copiada</Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              onClick={() => setSelectedLesson(lesson)}
            >
              <Eye className="w-4 h-4 mr-1" />
              Ver
            </Button>
            {isMine && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(createPageUrl("EditarClase") + `?id=${lesson.id}`)}
                title="Editar colaborativamente"
                className="dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Edit className="w-4 h-4 text-blue-500" />
              </Button>
            )}
            {showShareButton && isMine && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleCompartir(lesson)}
                title={lesson.compartida ? "Dejar de compartir" : "Compartir"}
                className="dark:border-slate-600 dark:hover:bg-slate-700"
              >
                <Share2 className={`w-4 h-4 ${lesson.compartida ? 'text-green-500' : 'text-slate-400'}`} />
              </Button>
            )}
            {showCopyButton && !isMine && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => copiarClase(lesson)}
                title="Copiar a mis clases"
                className="dark:border-slate-600 dark:hover:bg-slate-700"
              >
                <Copy className="w-4 h-4 text-blue-500" />
              </Button>
            )}
            {isMine && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteMutation.mutate(lesson.id)}
                className="dark:border-slate-600 dark:hover:bg-slate-700"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Mis Clases
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Gestiona y visualiza planes de clase - propios y compartidos por la comunidad
        </p>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar por título o materia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>
            <Select value={filterNivel} onValueChange={setFilterNivel}>
              <SelectTrigger className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                <SelectItem value="Todos">Todos los niveles</SelectItem>
                <SelectItem value="Primaria">Primaria</SelectItem>
                <SelectItem value="Secundaria">Secundaria</SelectItem>
                <SelectItem value="Superior">Superior</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterEstado} onValueChange={setFilterEstado}>
              <SelectTrigger className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                <SelectItem value="Todos">Todos los estados</SelectItem>
                <SelectItem value="Borrador">Borrador</SelectItem>
                <SelectItem value="Planificada">Planificada</SelectItem>
                <SelectItem value="En Progreso">En Progreso</SelectItem>
                <SelectItem value="Completada">Completada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6 dark:bg-slate-800">
          <TabsTrigger value="mis-clases" className="dark:data-[state=active]:bg-slate-700">Mis Clases ({misClases.length})</TabsTrigger>
          <TabsTrigger value="compartidas" className="dark:data-[state=active]:bg-slate-700">
            <Users className="w-4 h-4 mr-2" />
            Comunidad ({clasesCompartidas.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mis-clases">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : filterLessons(misClases).length === 0 ? (
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg">
                  {searchTerm || filterNivel !== "Todos" || filterEstado !== "Todos"
                    ? "No se encontraron clases con esos filtros"
                    : "Aún no tienes clases planificadas"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterLessons(misClases).map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} showShareButton />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="compartidas">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : filterLessons(clasesCompartidas).length === 0 ? (
            <Card className="border-none shadow-lg dark:bg-slate-800">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg">
                  No hay clases compartidas por otros docentes aún
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterLessons(clasesCompartidas).map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} showCopyButton />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* View Dialog */}
      <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-2xl dark:text-slate-100">{selectedLesson?.titulo}</DialogTitle>
            <div className="flex items-center gap-3 mt-2">
              <Badge>{selectedLesson?.estado}</Badge>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                {selectedLesson?.materia} • {selectedLesson?.nivel}
              </span>
              {selectedLesson?.autor_nombre && selectedLesson?.created_by !== user?.email && (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Por: {selectedLesson.autor_nombre}
                </span>
              )}
            </div>
          </DialogHeader>
          {selectedLesson && (
            <div className="space-y-6 mt-4">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">🎯 Objetivos</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedLesson.objetivos}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">📚 Contenido</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedLesson.contenido}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">🎨 Actividades</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedLesson.actividades}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">🛠️ Recursos</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedLesson.recursos_necesarios}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">✅ Evaluación</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedLesson.evaluacion}</p>
              </div>
              {selectedLesson.created_by !== user?.email && (
                <Button
                  onClick={() => {
                    copiarClase(selectedLesson);
                    setSelectedLesson(null);
                  }}
                  className="w-full"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar a Mis Clases
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}