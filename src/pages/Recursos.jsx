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
  BookOpen, 
  Plus, 
  Search, 
  ExternalLink,
  FileText,
  Video,
  Image as ImageIcon,
  Trash2
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

const iconMap = {
  "Video": Video,
  "Documento": FileText,
  "Presentación": FileText,
  "Juego": ImageIcon,
  "Actividad": ImageIcon,
  "Evaluación": FileText,
  "Otro": BookOpen
};

export default function Recursos() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTipo, setFilterTipo] = useState("Todos");
  const [filterNivel, setFilterNivel] = useState("Todos");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    tipo: "Documento",
    materia: "",
    nivel: "Todos",
    url: "",
    tags: ""
  });

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources'],
    queryFn: () => base44.entities.EducationalResource.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.EducationalResource.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setShowForm(false);
      resetForm();
      toast.success('Recurso agregado correctamente');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EducationalResource.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.success('Recurso eliminado correctamente');
    },
  });

  const resetForm = () => {
    setFormData({
      titulo: "",
      descripcion: "",
      tipo: "Documento",
      materia: "",
      nivel: "Todos",
      url: "",
      tags: ""
    });
  };

  const handleSubmit = () => {
    if (!formData.titulo || !formData.materia) {
      toast.error('El título y la materia son obligatorios');
      return;
    }
    createMutation.mutate(formData);
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.materia.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo = filterTipo === "Todos" || resource.tipo === filterTipo;
    const matchesNivel = filterNivel === "Todos" || resource.nivel === filterNivel;
    return matchesSearch && matchesTipo && matchesNivel;
  });

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
            Recursos Educativos
          </h1>
          <p className="text-slate-600 text-lg">
            Biblioteca de materiales organizados para tus clases
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Agregar Recurso
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-lg mb-6">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar recursos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterTipo} onValueChange={setFilterTipo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos los tipos</SelectItem>
                <SelectItem value="Video">Video</SelectItem>
                <SelectItem value="Documento">Documento</SelectItem>
                <SelectItem value="Presentación">Presentación</SelectItem>
                <SelectItem value="Juego">Juego</SelectItem>
                <SelectItem value="Actividad">Actividad</SelectItem>
                <SelectItem value="Evaluación">Evaluación</SelectItem>
              </SelectContent>
            </Select>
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
          </div>
        </CardContent>
      </Card>

      {/* Resources Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
        </div>
      ) : filteredResources.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">
              {searchTerm || filterTipo !== "Todos" || filterNivel !== "Todos"
                ? "No se encontraron recursos con esos filtros"
                : "Aún no tienes recursos registrados"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => {
            const Icon = iconMap[resource.tipo] || BookOpen;
            return (
              <Card key={resource.id} className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-orange-600" />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(resource.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">
                    {resource.titulo}
                  </CardTitle>
                  <div className="flex gap-2 flex-wrap mt-2">
                    <Badge variant="outline">{resource.tipo}</Badge>
                    <Badge variant="outline">{resource.nivel}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-slate-600">{resource.materia}</p>
                  {resource.descripcion && (
                    <p className="text-sm text-slate-500 line-clamp-3">
                      {resource.descripcion}
                    </p>
                  )}
                  {resource.tags && (
                    <div className="flex flex-wrap gap-1">
                      {resource.tags.split(',').map((tag, idx) => (
                        <span key={idx} className="text-xs bg-slate-100 px-2 py-1 rounded">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                  {resource.url && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => window.open(resource.url, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ver Recurso
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Agregar Recurso Educativo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="Título del recurso"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Descripción</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe el recurso..."
                className="mt-1 h-20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo de Recurso</Label>
                <Select
                  value={formData.tipo}
                  onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Video">Video</SelectItem>
                    <SelectItem value="Documento">Documento</SelectItem>
                    <SelectItem value="Presentación">Presentación</SelectItem>
                    <SelectItem value="Juego">Juego</SelectItem>
                    <SelectItem value="Actividad">Actividad</SelectItem>
                    <SelectItem value="Evaluación">Evaluación</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Nivel</Label>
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
              <Label>Materia *</Label>
              <Input
                value={formData.materia}
                onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                placeholder="Materia relacionada"
                className="mt-1"
              />
            </div>

            <div>
              <Label>URL del Recurso</Label>
              <Input
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>

            <div>
              <Label>Etiquetas (separadas por comas)</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="digital, interactivo, multimedia"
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
    </div>
  );
}