import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Save, FileText } from "lucide-react";
import { toast } from "sonner";

export default function StudentNotesDialog({ student, isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(student?.notas || "");

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Student.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Notas guardadas correctamente');
      onClose();
    },
  });

  const handleSave = () => {
    if (!student) return;
    updateMutation.mutate({
      id: student.id,
      data: { ...student, notas: notes }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl dark:bg-slate-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 dark:text-slate-100">
            <FileText className="w-5 h-5 text-blue-600" />
            Notas sobre {student?.nombre_completo}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div>
            <Label className="dark:text-slate-300">
              Observaciones cualitativas
            </Label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Registra observaciones sobre progreso, comportamiento, fortalezas, áreas de mejora, o cualquier aspecto relevante. Esta información será utilizada por la IA para generar análisis y recomendaciones más precisas.
            </p>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ejemplo: Muestra gran interés en actividades prácticas. Se distrae con facilidad en clases teóricas. Trabaja mejor en grupos pequeños. Ha mejorado notablemente en matemáticas este mes..."
              className="min-h-[300px] text-slate-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose} className="dark:border-slate-600 dark:text-slate-300">
              Cancelar
            </Button>
            <Button 
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? 'Guardando...' : 'Guardar Notas'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}