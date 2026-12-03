import { Routes, Route } from 'react-router-dom'

import Inicio from './pages/Inicio'
import Reservar from './pages/Reservar'
import Productos from './pages/Productos'
import AdminProductos from './pages/AdminProductos'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/reservar" element={<Reservar />} />
      <Route path="/productos" element={<Productos />} />
      <Route path="/admin/productos" element={<AdminProductos />} />
    </Routes>
  )
}

export default App