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
  Users, 
  Plus, 
  Search,
  UserPlus,
  Settings,
  Trash2,
  Lock,
  Globe
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function GruposTrabajo() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAddMemberDialog, setShowAddMemberDialog] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    tipo: "Departamento",
    privado: false
  });
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRol, setNewMemberRol] = useState("Miembro");

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['workGroups'],
    queryFn: () => base44.entities.WorkGroup.list('-created_date'),
  });

  const { data: allMembers = [] } = useQuery({
    queryKey: ['workGroupMembers'],
    queryFn: () => base44.entities.WorkGroupMember.list(),
  });

  const createGroupMutation = useMutation({
    mutationFn: (data) => base44.entities.WorkGroup.create(data),
    onSuccess: async (newGroup) => {
      // Agregar al creador como admin
      await base44.entities.WorkGroupMember.create({
        group_id: newGroup.id,
        docente_email: user?.email,
        docente_nombre: user?.full_name,
        rol: "Admin"
      });
      queryClient.invalidateQueries({ queryKey: ['workGroups'] });
      queryClient.invalidateQueries({ queryKey: ['workGroupMembers'] });
      setShowCreateForm(false);
      resetForm();
      toast.success('Grupo creado correctamente');
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (data) => base44.entities.WorkGroupMember.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workGroupMembers'] });
      setShowAddMemberDialog(false);
      setNewMemberEmail("");
      toast.success('Miembro agregado al grupo');
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (id) => base44.entities.WorkGroupMember.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workGroupMembers'] });
      toast.success('Miembro eliminado del grupo');
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: (id) => base44.entities.WorkGroup.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workGroups'] });
      toast.success('Grupo eliminado');
    },
  });

  const resetForm = () => {
    setFormData({
      nombre: "",
      descripcion: "",
      tipo: "Departamento",
      privado: false
    });
  };

  const handleCreateGroup = () => {
    if (!formData.nombre) {
      toast.error('El nombre del grupo es obligatorio');
      return;
    }
    createGroupMutation.mutate({
      ...formData,
      admin_email: user?.email,
      miembros_count: 1
    });
  };

  const handleAddMember = () => {
    if (!newMemberEmail) {
      toast.error('Ingresa el email del docente');
      return;
    }
    addMemberMutation.mutate({
      group_id: selectedGroup.id,
      docente_email: newMemberEmail,
      docente_nombre: newMemberEmail.split('@')[0],
      rol: newMemberRol
    });
  };

  const getGroupMembers = (groupId) => {
    return allMembers.filter(m => m.group_id === groupId);
  };

  const isUserAdmin = (groupId) => {
    const membership = allMembers.find(m => m.group_id === groupId && m.docente_email === user?.email);
    return membership?.rol === "Admin";
  };

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const isMember = allMembers.some(m => m.group_id === group.id && m.docente_email === user?.email);
    const isPublic = !group.privado;
    return matchesSearch && (isMember || isPublic);
  });

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Grupos de Trabajo
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Colabora con otros docentes en proyectos y departamentos
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Crear Grupo
        </Button>
      </div>

      {/* Search */}
      <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Buscar grupos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* Groups Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : filteredGroups.length === 0 ? (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-12 text-center">
            <Users className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              {searchTerm ? "No se encontraron grupos" : "Aún no hay grupos de trabajo"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((group) => {
            const members = getGroupMembers(group.id);
            const isAdmin = isUserAdmin(group.id);
            const isMember = members.some(m => m.docente_email === user?.email);

            return (
              <Card key={group.id} className="border-none shadow-lg hover:shadow-xl transition-shadow dark:bg-slate-800">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={
                      group.tipo === 'Departamento' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                      group.tipo === 'Proyecto' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                      group.tipo === 'Materia' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                      'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }>
                      {group.tipo}
                    </Badge>
                    <div className="flex gap-1">
                      {group.privado ? (
                        <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      ) : (
                        <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      )}
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => deleteGroupMutation.mutate(group.id)}
                        >
                          <Trash2 className="w-3 h-3 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-lg dark:text-slate-100">{group.nombre}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {group.descripcion && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {group.descripcion}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Users className="w-4 h-4" />
                    <span>{members.length} miembros</span>
                  </div>

                  {isMember && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Miembros:</div>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {members.slice(0, 3).map(member => (
                          <div key={member.id} className="flex items-center justify-between text-xs">
                            <span className="text-slate-600 dark:text-slate-400">{member.docente_nombre}</span>
                            <Badge variant="outline" className="text-xs dark:border-slate-600 dark:text-slate-400">
                              {member.rol}
                            </Badge>
                          </div>
                        ))}
                        {members.length > 3 && (
                          <p className="text-xs text-slate-500 dark:text-slate-500">+{members.length - 3} más</p>
                        )}
                      </div>
                    </div>
                  )}

                  {isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                      onClick={() => {
                        setSelectedGroup(group);
                        setShowAddMemberDialog(true);
                      }}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Agregar Miembro
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Group Dialog */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-slate-100">Crear Grupo de Trabajo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="dark:text-slate-300">Nombre del Grupo *</Label>
              <Input
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej: Departamento de Matemáticas"
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label className="dark:text-slate-300">Descripción</Label>
              <Textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe el propósito del grupo..."
                className="mt-1 h-20 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label className="dark:text-slate-300">Tipo de Grupo</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value) => setFormData({ ...formData, tipo: value })}
              >
                <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                  <SelectItem value="Departamento">Departamento</SelectItem>
                  <SelectItem value="Proyecto">Proyecto</SelectItem>
                  <SelectItem value="Materia">Materia</SelectItem>
                  <SelectItem value="Otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="privado"
                checked={formData.privado}
                onChange={(e) => setFormData({ ...formData, privado: e.target.checked })}
                className="w-4 h-4"
              />
              <Label htmlFor="privado" className="cursor-pointer dark:text-slate-300">
                Grupo privado (solo visible para miembros)
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowCreateForm(false)} className="dark:border-slate-600 dark:text-slate-300">
                Cancelar
              </Button>
              <Button onClick={handleCreateGroup} disabled={createGroupMutation.isPending}>
                Crear Grupo
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={showAddMemberDialog} onOpenChange={setShowAddMemberDialog}>
        <DialogContent className="dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-slate-100">Agregar Miembro</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="dark:text-slate-300">Email del Docente *</Label>
              <Input
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                placeholder="docente@ejemplo.com"
                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              />
            </div>

            <div>
              <Label className="dark:text-slate-300">Rol</Label>
              <Select value={newMemberRol} onValueChange={setNewMemberRol}>
                <SelectTrigger className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:border-slate-700">
                  <SelectItem value="Miembro">Miembro</SelectItem>
                  <SelectItem value="Editor">Editor</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowAddMemberDialog(false)} className="dark:border-slate-600 dark:text-slate-300">
                Cancelar
              </Button>
              <Button onClick={handleAddMember} disabled={addMemberMutation.isPending}>
                Agregar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}