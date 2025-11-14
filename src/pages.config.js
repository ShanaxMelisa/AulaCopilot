import Dashboard from './pages/Dashboard';
import GenerarClase from './pages/GenerarClase';
import MisClases from './pages/MisClases';
import Estudiantes from './pages/Estudiantes';
import Recursos from './pages/Recursos';
import FormacionDocente from './pages/FormacionDocente';
import Foros from './pages/Foros';
import Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "GenerarClase": GenerarClase,
    "MisClases": MisClases,
    "Estudiantes": Estudiantes,
    "Recursos": Recursos,
    "FormacionDocente": FormacionDocente,
    "Foros": Foros,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: Layout,
};