import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Search,
  TrendingUp,
  BookOpen,
  Target,
  Sparkles,
  Award
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import StudentLearningPath from "../components/StudentLearningPath";

export default function RutasAprendizaje() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showPathDialog, setShowPathDialog] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list('-created_date'),
  });

  const { data: learningPaths = [] } = useQuery({
    queryKey: ['learningPaths'],
    queryFn: () => base44.entities.LearningPath.list('-created_date'),
  });

  const { data: recommendations = [] } = useQuery({
    queryKey: ['recommendations'],
    queryFn: () => base44.entities.LearningRecommendation.list(),
  });

  const filteredStudents = students.filter(s =>
    s.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStudentPath = (studentId) => {
    return learningPaths.find(p => p.estudiante_id === studentId && p.activa);
  };

  const getStudentRecommendations = (studentId) => {
    return recommendations.filter(r => r.estudiante_id === studentId);
  };

  const getCompletionRate = (studentId) => {
    const recs = getStudentRecommendations(studentId);
    if (recs.length === 0) return 0;
    const completed = recs.filter(r => r.completada).length;
    return Math.round((completed / recs.length) * 100);
  };

  const studentsWithPaths = filteredStudents.filter(s => getStudentPath(s.id));
  const studentsWithoutPaths = filteredStudents.filter(s => !getStudentPath(s.id));

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Rutas de Aprendizaje Personalizadas
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Crea planes de aprendizaje adaptados a cada estudiante con IA
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Estudiantes</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{students.length}</p>
              </div>
              <Users className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Con Rutas</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">{studentsWithPaths.length}</p>
              </div>
              <Target className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Recomendaciones</p>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{recommendations.length}</p>
              </div>
              <BookOpen className="w-12 h-12 text-purple-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Completadas</p>
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                  {recommendations.filter(r => r.completada).length}
                </p>
              </div>
              <Award className="w-12 h-12 text-orange-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg dark:bg-slate-800 mb-6">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Buscar estudiante..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
            />
          </div>
        </CardContent>
      </Card>

      {studentsWithPaths.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            Estudiantes con Rutas Activas
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentsWithPaths.map((student) => {
              const path = getStudentPath(student.id);
              const completionRate = getCompletionRate(student.id);
              const recs = getStudentRecommendations(student.id);

              return (
                <Card 
                  key={student.id} 
                  className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer dark:bg-slate-800"
                  onClick={() => {
                    setSelectedStudent(student);
                    setShowPathDialog(true);
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg dark:text-slate-100">{student.nombre_completo}</CardTitle>
                      <Badge className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                        <Target className="w-3 h-3 mr-1" />
                        Activa
                      </Badge>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{path?.materia}</Badge>
                      <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{path?.ritmo}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-600 dark:text-slate-400">Progreso</span>
                        <span className="font-medium dark:text-slate-300">{student.progreso || 0}%</span>
                      </div>
                      <Progress value={student.progreso || 0} className="h-2" />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-600 dark:text-slate-400">Recomendaciones</span>
                        <span className="font-medium dark:text-slate-300">{completionRate}%</span>
                      </div>
                      <Progress value={completionRate} className="h-2" />
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <BookOpen className="w-4 h-4" />
                      <span>{recs.length} actividades sugeridas</span>
                    </div>

                    {path?.estilo_aprendizaje && (
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <TrendingUp className="w-4 h-4" />
                        <span>Estilo: {path.estilo_aprendizaje}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {studentsWithoutPaths.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            Estudiantes sin Ruta Asignada
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentsWithoutPaths.map((student) => (
              <Card 
                key={student.id} 
                className="border-none shadow-lg hover:shadow-xl transition-shadow cursor-pointer dark:bg-slate-800"
                onClick={() => {
                  setSelectedStudent(student);
                  setShowPathDialog(true);
                }}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg dark:text-slate-100">{student.nombre_completo}</CardTitle>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{student.nivel}</Badge>
                    {student.materia && (
                      <Badge variant="outline" className="dark:border-slate-600 dark:text-slate-400">{student.materia}</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600 dark:text-slate-400">Progreso</span>
                      <span className="font-medium dark:text-slate-300">{student.progreso || 0}%</span>
                    </div>
                    <Progress value={student.progreso || 0} className="h-2" />
                  </div>

                  <Button 
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedStudent(student);
                      setShowPathDialog(true);
                    }}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Crear Ruta con IA
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog open={showPathDialog} onOpenChange={setShowPathDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="dark:text-slate-100">
              Ruta de Aprendizaje - {selectedStudent?.nombre_completo}
            </DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <StudentLearningPath 
              student={selectedStudent}
              onClose={() => setShowPathDialog(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}