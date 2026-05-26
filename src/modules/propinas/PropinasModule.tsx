import { useState } from 'react';
import { Users, Plus } from 'lucide-react';
import { api } from '../../shared/api/satoriApi';

/**
 * Módulo Propinas — Funcional basado en SOP y apps antiguas
 * Registro por turno/empleado + vista gerencial
 * (Sin tocar las apps antiguas)
 */

interface PropinasModuleProps {
  demoMode: boolean;
  isAdmin: boolean;
  onSync: () => void;
}

export function PropinasModule({ demoMode, isAdmin, onSync }: PropinasModuleProps) {
  const [turno, setTurno] = useState('mediodia');
  const [empleado, setEmpleado] = useState('Dolores');
  const [monto, setMonto] = useState(0);
  const [metodo, setMetodo] = useState('efectivo');

  const [registros, setRegistros] = useState([
    { empleado: 'Dolores', turno: 'mediodia', monto: 68000, metodo: 'efectivo', hora: '14:30' },
    { empleado: 'Rocio', turno: 'noche', monto: 52500, metodo: 'tarjeta', hora: '22:10' },
    { empleado: 'Jaime', turno: 'mediodia', monto: 41000, metodo: 'efectivo', hora: '15:05' },
  ]);

  const empleados = ['Dolores', 'Rocio', 'Jaime', 'Melani', 'Nacho', 'Jota'];

  const registrarPropina = async () => {
    const nuevo = {
      empleado,
      turno,
      monto,
      metodo,
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setRegistros([nuevo, ...registros]);

    if (!demoMode) {
      await api.savePropina(nuevo);
    }

    setMonto(0);
    onSync();
    alert(`Propina de ${empleado} registrada (demo)`);
  };

  const total = registros.reduce((sum, r) => sum + r.monto, 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Users size={22} /> Propinas
          </h2>
          <p className="text-[#8a8070] text-sm">Registro por turno/empleado • Vista gerencial</p>
        </div>
      </div>

      {/* Formulario de registro (visible para todos en Operaciones y Admin) */}
      <div className="card max-w-lg mb-8">
        <h3 className="font-bold mb-4">Registrar Propina del Turno</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select className="select" value={empleado} onChange={e => setEmpleado(e.target.value)}>
            {empleados.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <select className="select" value={turno} onChange={e => setTurno(e.target.value)}>
            <option value="mediodia">Mediodía</option>
            <option value="noche">Noche</option>
          </select>
          <input 
            className="input" 
            type="number" 
            placeholder="Monto ₡" 
            value={monto} 
            onChange={e => setMonto(Number(e.target.value))} 
          />
          <select className="select" value={metodo} onChange={e => setMetodo(e.target.value)}>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
          </select>
        </div>
        <button onClick={registrarPropina} className="btn btn-primary mt-4 w-full flex items-center justify-center gap-2">
          <Plus size={16} /> Registrar Propina
        </button>
      </div>

      {/* Vista Gerencial (solo en Administración) */}
      {isAdmin && (
        <div className="card">
          <div className="flex justify-between mb-4">
            <h3 className="font-bold tracking-wider text-sm">RESUMEN DEL PERÍODO (Gerencial)</h3>
            <div className="text-2xl font-bold text-[#c23b22]">₡{total.toLocaleString()}</div>
          </div>

          <div className="space-y-2 text-sm">
            {registros.map((r, i) => (
              <div key={i} className="flex justify-between py-1.5 border-b border-[#f0e9dc] last:border-none">
                <span>{r.hora} • {r.empleado} ({r.turno})</span>
                <span>₡{r.monto.toLocaleString()} • {r.metodo}</span>
              </div>
            ))}
          </div>

          {!demoMode && (
            <p className="text-[10px] text-[#4a7c59] mt-4">Datos reales del Apps Script v4.1</p>
          )}
        </div>
      )}

      {!isAdmin && (
        <div className="text-xs text-[#8a8070] mt-4">
          Vista de empleado: solo tus propinas del turno actual. (En desarrollo)
        </div>
      )}
    </div>
  );
}
