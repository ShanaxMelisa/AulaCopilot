import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Star, 
  Award, 
  Target, 
  Zap,
  TrendingUp,
  Flame
} from "lucide-react";

const achievementIcons = {
  "Bronce": "🥉",
  "Plata": "🥈",
  "Oro": "🥇",
  "Platino": "💎",
  "Diamante": "👑"
};

const categoryIcons = {
  "Progreso": Target,
  "Asistencia": Star,
  "Actividades": Award,
  "Racha": Flame,
  "Perfección": Trophy,
  "Explorador": TrendingUp
};

export default function GamificationPanel({ student, achievements = [], recommendations = [] }) {
  const puntos = student.puntos_totales || 0;
  const nivel = Math.floor(puntos / 100) + 1;
  const puntosParaProximoNivel = (nivel * 100) - puntos;
  const progresoNivel = ((puntos % 100) / 100) * 100;

  const completadas = recommendations.filter(r => r.completada).length;
  const racha = student.racha_dias || 0;

  const achievementsByType = achievements.reduce((acc, a) => {
    acc[a.tipo] = (acc[a.tipo] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {/* Nivel y Puntos */}
      <Card className="border-none shadow-lg bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Star className="w-8 h-8 text-white" fill="white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Nivel {nivel}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{puntos} puntos totales</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{puntos}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">XP</p>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600 dark:text-slate-400">Próximo nivel</span>
              <span className="font-medium dark:text-slate-300">{puntosParaProximoNivel} XP restantes</span>
            </div>
            <Progress value={progresoNivel} className="h-3 bg-yellow-200 dark:bg-yellow-900/30" />
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{achievements.length}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Logros</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <Zap className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{completadas}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Completadas</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <Flame className="w-8 h-8 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{racha}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Días racha</p>
          </CardContent>
        </Card>
      </div>

      {/* Logros Recientes */}
      {achievements.length > 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 dark:text-slate-100">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Logros Desbloqueados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {achievements.slice(0, 5).map((achievement) => {
                const CategoryIcon = categoryIcons[achievement.categoria] || Award;
                return (
                  <div
                    key={achievement.id}
                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-700 rounded-lg"
                  >
                    <div className="text-3xl">{achievementIcons[achievement.tipo]}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{achievement.titulo}</h4>
                        <Badge className={
                          achievement.tipo === "Diamante" ? "bg-purple-600" :
                          achievement.tipo === "Platino" ? "bg-slate-600" :
                          achievement.tipo === "Oro" ? "bg-yellow-600" :
                          achievement.tipo === "Plata" ? "bg-gray-500" :
                          "bg-orange-700"
                        }>
                          {achievement.tipo}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{achievement.descripcion}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 font-bold">
                        <Star className="w-4 h-4" />
                        <span>+{achievement.puntos_otorgados}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Colección de Trofeos */}
      {Object.keys(achievementsByType).length > 0 && (
        <Card className="border-none shadow-lg dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="text-lg dark:text-slate-100">Colección de Trofeos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-4">
              {Object.entries(achievementsByType).map(([tipo, count]) => (
                <div key={tipo} className="text-center">
                  <div className="text-4xl mb-2">{achievementIcons[tipo]}</div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{tipo}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">x{count}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}