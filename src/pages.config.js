import Dashboard from './pages/Dashboard';
import GenerarClase from './pages/GenerarClase';
import MisClases from './pages/MisClases';
import Estudiantes from './pages/Estudiantes';
import Recursos from './pages/Recursos';
import FormacionDocente from './pages/FormacionDocente';
import Foros from './pages/Foros';
import TutorIA from './pages/TutorIA';
import Analytics from './pages/Analytics';
import GruposTrabajo from './pages/GruposTrabajo';
import EditarClase from './pages/EditarClase';
import Notificaciones from './pages/Notificaciones';
import RutasAprendizaje from './pages/RutasAprendizaje';
import GenerarEvaluacion from './pages/GenerarEvaluacion';
import RetroalimentacionIA from './pages/RetroalimentacionIA';
import ActividadesDiferenciadas from './pages/ActividadesDiferenciadas';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "GenerarClase": GenerarClase,
    "MisClases": MisClases,
    "Estudiantes": Estudiantes,
    "Recursos": Recursos,
    "FormacionDocente": FormacionDocente,
    "Foros": Foros,
    "TutorIA": TutorIA,
    "Analytics": Analytics,
    "GruposTrabajo": GruposTrabajo,
    "EditarClase": EditarClase,
    "Notificaciones": Notificaciones,
    "RutasAprendizaje": RutasAprendizaje,
    "GenerarEvaluacion": GenerarEvaluacion,
    "RetroalimentacionIA": RetroalimentacionIA,
    "ActividadesDiferenciadas": ActividadesDiferenciadas,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};