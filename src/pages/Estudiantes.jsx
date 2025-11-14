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
import { Progress } from "@/components/ui/progress";
import { Users, Plus, Search, Edit, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Estudiantes() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    nombre_completo: "",
    nivel: "Secundaria",
    grado: "",
    materia: "",
    notas: "",
    progreso: 0,
    asistencia: 100,
    estado: "Activo"
  });

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Student.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      resetForm();
      toast.success('Estudiante agregado correctamente');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Student.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      setEditingStudent(null);
      resetForm();
      toast.success('Estudiante actualizado correctamente');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Student.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Estudiante eliminado correctamente');
    },
  });

  const resetForm = () => {
    setFormData({
      nombre_completo: "",
      nivel: "Secundaria",
      grado: "",
      materia: "",
      notas: "",
      progreso: 0,
      asistencia: 100,
      estado: "Activo"
    });
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData(student);
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!formData.nombre_completo) {
      toast.error('El nombre es obligatorio');
      return;
    }

    if (editingStudent) {
      updateMutation.mutate({ id: editingStudent.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filteredStudents = students.filter(student =>
    student.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.materia?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Estudiantes
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Gestiona y da seguimiento a tus estudiantes
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setEditingStudent(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Agregar Estudiante
        </Button>
      </div>

      {/* Search */}
      <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Buscar por nombre o materia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-slate-900 dark:text-slate-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* Students List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : filteredStudents.length === 0 ? (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-12 text-center">
            <Users className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              {searchTerm ? "No se encontraron estudiantes" : "Aún no tienes estudiantes registrados"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <Card key={student.id} className="border-none shadow-lg hover:shadow-xl transition-shadow dark:bg-slate-800">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2 dark:text-slate-100">{student.nombre_completo}</CardTitle>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{student.nivel}</Badge>
                      {student.grado && <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{student.grado}</Badge>}
                      <Badge className={
                        student.estado === 'Activo' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        student.estado === 'En Observación' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                        'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }>
                        {student.estado}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {student.materia && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">📚 {student.materia}</p>
                )}
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Progreso</span>
                    <span className="font-medium dark:text-slate-300">{student.progreso || 0}%</span>
                  </div>
                  <Progress value={student.progreso || 0} className="h-2" />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Asistencia</span>
                    <span className="font-medium dark:text-slate-300">{student.asistencia || 0}%</span>
                  </div>
                  <Progress value={student.asistencia || 0} className="h-2" />
                </div>

                {student.notas && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {student.notas}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 dark:border-slate-600 dark:text-slate-300"
                    onClick={() => handleEdit(student)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteMutation.mutate(student.id)}
                    className="dark:border-slate-600 dark:hover:bg-slate-700"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-slate-100">
              {editingStudent ? 'Editar Estudiante' : 'Agregar Estudiante'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="dark:text-slate-300">Nombre Completo *</Label>
              <Input
                value={formData.nombre_completo}
                onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
                placeholder="Nombre del estudiante"
                className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="dark:text-slate-300">Nivel</Label>
                <Select
                  value={formData.nivel}
                  onValueChange={(value) => setFormData({ ...formData, nivel: value })}
                >
                  <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Superior">Superior</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="dark:text-slate-300">Grado/Año</Label>
                <Input
                  value={formData.grado}
                  onChange={(e) => setFormData({ ...formData, grado: e.target.value })}
                  placeholder="Ej: 3° año"
                  className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <Label className="dark:text-slate-300">Materia</Label>
              <Input
                value={formData.materia}
                onChange={(e) => setFormData({ ...formData, materia: e.target.value })}
                placeholder="Materia principal"
                className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="dark:text-slate-300">Progreso (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progreso}
                  onChange={(e) => setFormData({ ...formData, progreso: parseInt(e.target.value) || 0 })}
                  className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>

              <div>
                <Label className="dark:text-slate-300">Asistencia (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.asistencia}
                  onChange={(e) => setFormData({ ...formData, asistencia: parseInt(e.target.value) || 0 })}
                  className="mt-1 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <Label className="dark:text-slate-300">Estado</Label>
              <Select
                value={formData.estado}
                onValueChange={(value) => setFormData({ ...formData, estado: value })}
              >
                <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                  <SelectItem value="En Observación">En Observación</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="dark:text-slate-300">Notas y Observaciones</Label>
              <Textarea
                value={formData.notas}
                onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                placeholder="Observaciones del docente..."
                className="mt-1 h-20 text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowForm(false)} className="dark:border-slate-600 dark:text-slate-300">
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingStudent ? 'Actualizar' : 'Agregar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}