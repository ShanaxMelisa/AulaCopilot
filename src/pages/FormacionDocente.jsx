import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, Plus, CheckCircle, Clock, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const categoryColors = {
  "IA en Educación": "from-purple-500 to-indigo-500",
  "Metodologías Pedagógicas": "from-blue-500 to-cyan-500",
  "Tecnología Educativa": "from-green-500 to-emerald-500",
  "Evaluación": "from-orange-500 to-amber-500",
  "Gestión del Aula": "from-pink-500 to-rose-500",
  "Desarrollo Profesional": "from-indigo-500 to-purple-500"
};

export default function FormacionDocente() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    categoria: "IA en Educación",
    duracion: "",
    contenido: "",
    url_recurso: ""
  });

  const { data: trainings = [], isLoading } = useQuery({
    queryKey: ['trainings'],
    queryFn: () => base44.entities.TeacherTraining.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherTraining.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      setShowForm(false);
      resetForm();
      toast.success('Curso agregado correctamente');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeacherTraining.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      toast.success('Progreso actualizado');
    },
  });

  const resetForm = () => {
    setFormData({
      titulo: "",
      descripcion: "",
      categoria: "IA en Educación",
      duracion: "",
      contenido: "",
      url_recurso: ""
    });
  };

  const handleSubmit = () => {
    if (!formData.titulo) {
      toast.error('El título es obligatorio');
      return;
    }
    createMutation.mutate(formData);
  };

  const toggleComplete = (training) => {
    updateMutation.mutate({
      id: training.id,
      data: {
        ...training,
        completado: !training.completado,
        progreso: !training.completado ? 100 : training.progreso
      }
    });
  };

  const categorias = [...new Set(trainings.map(t => t.categoria))];

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
            Formación Docente
          </h1>
          <p className="text-slate-600 text-lg">
            Recursos y cursos para tu desarrollo profesional continuo
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Agregar Curso
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Total de Cursos</p>
                <p className="text-3xl font-bold text-slate-900">{trainings.length}</p>
              </div>
              <GraduationCap className="w-12 h-12 text-indigo-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Completados</p>
                <p className="text-3xl font-bold text-green-600">
                  {trainings.filter(t => t.completado).length}
                </p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">En Progreso</p>
                <p className="text-3xl font-bold text-blue-600">
                  {trainings.filter(t => !t.completado).length}
                </p>
              </div>
              <Clock className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trainings by Category */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        </div>
      ) : trainings.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <GraduationCap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">
              Aún no tienes cursos de formación registrados
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {categorias.map(categoria => {
            const cursos = trainings.filter(t => t.categoria === categoria);
            return (
              <div key={categoria}>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">{categoria}</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cursos.map((training) => (
                    <Card key={training.id} className="border-none shadow-lg hover:shadow-xl transition-shadow">
                      <div className={`h-2 bg-gradient-to-r ${categoryColors[training.categoria]} rounded-t-lg`} />
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between mb-2">
                          <CardTitle className="text-lg line-clamp-2 flex-1">
                            {training.titulo}
                          </CardTitle>
                          {training.completado && (
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 ml-2" />
                          )}
                        </div>
                        {training.duracion && (
                          <p className="text-sm text-slate-600">⏱️ {training.duracion}</p>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {training.descripcion && (
                          <p className="text-sm text-slate-600 line-clamp-3">
                            {training.descripcion}
                          </p>
                        )}

                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-600">Progreso</span>
                            <span className="font-medium">{training.progreso || 0}%</span>
                          </div>
                          <Progress value={training.progreso || 0} className="h-2" />
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => setSelectedTraining(training)}
                          >
                            Ver Detalles
                          </Button>
                          {training.url_recurso && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(training.url_recurso, '_blank')}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          )}
                        </div>

                        <Button
                          variant={training.completado ? "secondary" : "default"}
                          size="sm"
                          className="w-full"
                          onClick={() => toggleComplete(training)}
                        >
                          {training.completado ? 'Marcar como Pendiente' : 'Marcar como Completado'}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Agregar Curso de Formación</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="Título del curso"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Descripción</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe el curso..."
                className="mt-1 h-20"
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
                    <SelectItem value="IA en Educación">IA en Educación</SelectItem>
                    <SelectItem value="Metodologías Pedagógicas">Metodologías Pedagógicas</SelectItem>
                    <SelectItem value="Tecnología Educativa">Tecnología Educativa</SelectItem>
                    <SelectItem value="Evaluación">Evaluación</SelectItem>
                    <SelectItem value="Gestión del Aula">Gestión del Aula</SelectItem>
                    <SelectItem value="Desarrollo Profesional">Desarrollo Profesional</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Duración</Label>
                <Input
                  value={formData.duracion}
                  onChange={(e) => setFormData({ ...formData, duracion: e.target.value })}
                  placeholder="Ej: 4 semanas, 20 horas"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Contenido</Label>
              <Textarea
                value={formData.contenido}
                onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                placeholder="Describe el contenido del curso..."
                className="mt-1 h-24"
              />
            </div>

            <div>
              <Label>URL del Recurso</Label>
              <Input
                value={formData.url_recurso}
                onChange={(e) => setFormData({ ...formData, url_recurso: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                Agregar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={!!selectedTraining} onOpenChange={() => setSelectedTraining(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTraining?.titulo}</DialogTitle>
            <Badge className="w-fit mt-2">{selectedTraining?.categoria}</Badge>
          </DialogHeader>
          {selectedTraining && (
            <div className="space-y-4 mt-4">
              {selectedTraining.descripcion && (
                <div>
                  <h3 className="font-semibold mb-2">Descripción</h3>
                  <p className="text-slate-700">{selectedTraining.descripcion}</p>
                </div>
              )}
              {selectedTraining.contenido && (
                <div>
                  <h3 className="font-semibold mb-2">Contenido</h3>
                  <p className="text-slate-700 whitespace-pre-wrap">{selectedTraining.contenido}</p>
                </div>
              )}
              {selectedTraining.duracion && (
                <div>
                  <h3 className="font-semibold mb-2">Duración</h3>
                  <p className="text-slate-700">{selectedTraining.duracion}</p>
                </div>
              )}
              <div>
                <h3 className="font-semibold mb-2">Progreso</h3>
                <Progress value={selectedTraining.progreso || 0} className="h-3" />
                <p className="text-sm text-slate-600 mt-1">{selectedTraining.progreso || 0}% completado</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}