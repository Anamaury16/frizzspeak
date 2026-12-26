import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import ToastRenderer from './components/ui/Toast'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import FocusLayout from './components/layout/FocusLayout'

import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'

import RutaPage from './pages/ruta/RutaPage'
import DayDetailPage from './pages/ruta/DayDetailPage'

import ClasePage from './pages/clase/ClasePage'
import ExamenPage from './pages/examen/ExamenPage'

import RepasoPage from './pages/repaso/RepasoPage'

import PalabrasPage from './pages/palabras/PalabrasPage'
import PalabraDetailPage from './pages/palabras/PalabraDetailPage'

import JuegosPage from './pages/juegos/JuegosPage'
import JuegoPage from './pages/juegos/JuegoPage'

import ConversacionPage from './pages/conversacion/ConversacionPage'

import TareasPage from './pages/tareas/TareasPage'

import NotasPage from './pages/notas/NotasPage'
import NotaDetailPage from './pages/notas/NotaDetailPage'

import ProgresoPage from './pages/progreso/ProgresoPage'
import HistorialPage from './pages/historial/HistorialPage'
import HistorialDiaPage from './pages/historial/HistorialDiaPage'
import RevisionExamenPage from './pages/examen/RevisionExamenPage'
import LeccionesPage from './pages/lecciones/LeccionesPage'
import LeccionPage from './pages/lecciones/LeccionPage'
import CertificadosPage from './pages/certificados/CertificadosPage'
import AjustesPage from './pages/ajustes/AjustesPage'
import PlanesPage from './pages/planes/PlanesPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ToastRenderer />
        <BrowserRouter>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<LoginPage />} />

            {/* Rutas protegidas */}
            <Route element={<ProtectedRoute />}>

              {/* Páginas con barra de navegación */}
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/ruta" element={<RutaPage />} />
                <Route path="/ruta/:modulo/dia/:dia" element={<DayDetailPage />} />
                <Route path="/repaso" element={<RepasoPage />} />
                <Route path="/palabras" element={<PalabrasPage />} />
                <Route path="/palabras/:id" element={<PalabraDetailPage />} />
                <Route path="/conversacion" element={<ConversacionPage />} />
                <Route path="/juegos" element={<JuegosPage />} />
                <Route path="/juegos/:juego" element={<JuegoPage />} />
                <Route path="/tareas" element={<TareasPage />} />
                <Route path="/notas" element={<NotasPage />} />
                <Route path="/notas/:id" element={<NotaDetailPage />} />
                <Route path="/progreso" element={<ProgresoPage />} />
                <Route path="/historial" element={<HistorialPage />} />
                <Route path="/historial/:dayId" element={<HistorialDiaPage />} />
                <Route path="/examenes/:id" element={<RevisionExamenPage />} />
                <Route path="/lecciones" element={<LeccionesPage />} />
                <Route path="/lecciones/:id" element={<LeccionPage />} />
                <Route path="/certificados" element={<CertificadosPage />} />
                <Route path="/ajustes" element={<AjustesPage />} />
                <Route path="/planes" element={<PlanesPage />} />
              </Route>

              {/* Modo enfoque — sin barra de navegación */}
              <Route element={<FocusLayout />}>
                <Route path="/clase/:modulo/:dia" element={<ClasePage />} />
                <Route path="/examen/:modulo" element={<ExamenPage />} />
              </Route>

            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
