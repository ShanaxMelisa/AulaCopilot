import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  BookOpen, 
  Sparkles, 
  Search,
  Filter,
  Eye,
  Trash2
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
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterNivel, setFilterNivel] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [selectedLesson, setSelectedLesson] = useState(null);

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

  const filteredLessons = lessonPlans.filter(lesson => {
    const matchesSearch = lesson.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lesson.materia.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesNivel = filterNivel === "Todos" || lesson.nivel === filterNivel;
    const matchesEstado = filterEstado === "Todos" || lesson.estado === filterEstado;
    return matchesSearch && matchesNivel && matchesEstado;
  });

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
          Mis Clases
        </h1>
        <p className="text-slate-600 text-lg">
          Gestiona y visualiza todos tus planes de clase
        </p>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-lg mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar por título o materia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterNivel} onValueChange={setFilterNivel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos los niveles</SelectItem>
                <SelectItem value="Primaria">Primaria</SelectItem>
                <SelectItem value="Secundaria">Secundaria</SelectItem>
                <SelectItem value="Superior">Superior</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterEstado} onValueChange={setFilterEstado}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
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

      {/* Lessons Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : filteredLessons.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">
              {searchTerm || filterNivel !== "Todos" || filterEstado !== "Todos"
                ? "No se encontraron clases con esos filtros"
                : "Aún no tienes clases planificadas"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <Card key={lesson.id} className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between mb-2">
                  <Badge className={
                    lesson.estado === 'Completada' ? 'bg-green-100 text-green-700' :
                    lesson.estado === 'En Progreso' ? 'bg-blue-100 text-blue-700' :
                    lesson.estado === 'Planificada' ? 'bg-purple-100 text-purple-700' :
                    'bg-slate-100 text-slate-700'
                  }>
                    {lesson.estado}
                  </Badge>
                  {lesson.generada_con_ia && (
                    <Sparkles className="w-4 h-4 text-purple-500" />
                  )}
                </div>
                <CardTitle className="text-lg line-clamp-2">
                  {lesson.titulo}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <BookOpen className="w-4 h-4" />
                    <span>{lesson.materia}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="w-4 h-4" />
                    <span>{lesson.nivel} • {lesson.duracion}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedLesson(lesson)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Ver
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteMutation.mutate(lesson.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedLesson?.titulo}</DialogTitle>
            <div className="flex items-center gap-3 mt-2">
              <Badge>{selectedLesson?.estado}</Badge>
              <span className="text-sm text-slate-600">
                {selectedLesson?.materia} • {selectedLesson?.nivel}
              </span>
            </div>
          </DialogHeader>
          {selectedLesson && (
            <div className="space-y-6 mt-4">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">🎯 Objetivos</h3>
                <p className="text-slate-700 whitespace-pre-wrap">{selectedLesson.objetivos}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">📚 Contenido</h3>
                <p className="text-slate-700 whitespace-pre-wrap">{selectedLesson.contenido}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">🎨 Actividades</h3>
                <p className="text-slate-700 whitespace-pre-wrap">{selectedLesson.actividades}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">🛠️ Recursos</h3>
                <p className="text-slate-700 whitespace-pre-wrap">{selectedLesson.recursos_necesarios}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">✅ Evaluación</h3>
                <p className="text-slate-700 whitespace-pre-wrap">{selectedLesson.evaluacion}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}