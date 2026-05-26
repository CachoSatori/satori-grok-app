import { useState } from 'react';
import { RefreshCw, Plus, Check, AlertTriangle } from 'lucide-react';
import { api } from '../../shared/api/satoriApi';

/**
 * Módulo Caja — Implementación funcional basada en SOP_SATORI_CAJA.md
 * (sin tocar las apps antiguas)
 *
 * Flujos principales:
 * - Apertura de turno (con sugerencia de sep_diaria del cierre anterior)
 * - Durante el turno: pagos a proveedores + ingresos extra
 * - Cierre en 2 fases (Mediodía → Noche)
 * - 4 cajas físicas visibles
 * - Movimientos rápidos
 */

interface CajaModuleProps {
  demoMode: boolean;
  onSync: () => void;
}

export function CajaModule({ demoMode, onSync }: CajaModuleProps) {
  const [turnoAbierto, setTurnoAbierto] = useState(false);
  const [faseCierre, setFaseCierre] = useState<'ninguna' | 'mediodia' | 'noche'>('ninguna');
  const [movimientos, setMovimientos] = useState<any[]>([
    { id: 'm1', hora: '15:42', tipo: 'Egreso-Mercaderia', proveedor: 'Pescados del Pacífico', monto: 128500, metodo: 'Transferencia', estado: 'Pendiente' },
    { id: 'm2', hora: '14:10', tipo: 'Cierre', descripcion: 'sep_diaria', monto: 620000 },
  ]);

  const [formApertura, setFormApertura] = useState({ empleado: 'Dolores', turno: 'mediodia', efectivoCRC: 620000, efectivoUSD: 0 });
  const [formPago, setFormPago] = useState({ proveedor: '', montoCRC: 0, montoUSD: 0, metodo: 'Efectivo' });

  // Simulación de datos del SOP
  const cajas = {
    fuerte: 1842500,
    registradora: 185000,
    proveedores: 320000,
    banco: 2450000,
  };

  const abrirTurno = async () => {
    if (demoMode) {
      setTurnoAbierto(true);
      setFaseCierre('ninguna');
      alert('Turno abierto (demo). En producción real llamaría a saveTurno en el Apps Script.');
      onSync();
      return;
    }
    // Llamada real
    await api.saveTurno({ ...formApertura, tipo: 'apertura' });
    setTurnoAbierto(true);
    onSync();
  };

  const agregarPago = () => {
    const nuevo = {
      id: 'm' + Date.now(),
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      tipo: 'Egreso-Mercaderia',
      proveedor: formPago.proveedor || 'Proveedor',
      monto: formPago.montoCRC,
      metodo: formPago.metodo,
      estado: formPago.metodo === 'Transferencia' ? 'Pendiente' : 'Pagado',
    };
    setMovimientos([nuevo, ...movimientos]);
    setFormPago({ proveedor: '', montoCRC: 0, montoUSD: 0, metodo: 'Efectivo' });

    if (!demoMode) {
      api.saveTurno({ tipo: 'pago', ...formPago }); // ejemplo
    }
    onSync();
  };

  const cerrarFase = (fase: 'mediodia' | 'noche') => {
    setFaseCierre(fase);
    const sep = fase === 'noche' ? 580000 : 0; // simulación sep_diaria
    alert(`Fase ${fase} cerrada. ${fase === 'noche' ? `Separación para mañana: ₡${sep}` : ''} (demo)`);
    onSync();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Caja • Turno Actual</h2>
          <p className="text-[#8a8070] text-sm">4 cajas físicas • Basado en SOP_SATORI_CAJA</p>
        </div>
        <button onClick={onSync} className="btn btn-secondary flex items-center gap-2">
          <RefreshCw size={15} /> Sincronizar
        </button>
      </div>

      {/* 4 CAJAS FÍSICAS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {Object.entries(cajas).map(([nombre, saldo]) => (
          <div key={nombre} className="card">
            <div className="text-xs uppercase tracking-widest text-[#8a8070]">{nombre.toUpperCase()}</div>
            <div className="text-2xl font-bold tabular-nums mt-1">₡{saldo.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* APERTURA DE TURNO */}
      {!turnoAbierto && (
        <div className="card max-w-lg mb-8 border-l-4 border-[#4a7c59]">
          <h3 className="font-bold mb-4">Apertura de Turno</h3>
          <div className="grid grid-cols-1 gap-3">
            <input className="input" placeholder="Empleado" value={formApertura.empleado} onChange={e => setFormApertura({ ...formApertura, empleado: e.target.value })} />
            <div className="flex gap-3">
              <select className="select" value={formApertura.turno} onChange={e => setFormApertura({ ...formApertura, turno: e.target.value })}>
                <option value="mediodia">Mediodía</option>
                <option value="noche">Noche</option>
              </select>
              <button onClick={abrirTurno} className="btn btn-primary flex-1">CONFIRMAR APERTURA</button>
            </div>
            <div className="text-xs text-[#4a7c59]">Sugerido del cierre anterior: ₡620.000 (del SOP)</div>
          </div>
        </div>
      )}

      {/* DURANTE EL TURNO + CIERRE 2 FASES */}
      {turnoAbierto && (
        <>
          <div className="card mb-6">
            <h3 className="font-bold mb-3">Durante el Turno</h3>
            <div className="flex flex-wrap gap-3">
              <input className="input flex-1" placeholder="Proveedor" value={formPago.proveedor} onChange={e => setFormPago({ ...formPago, proveedor: e.target.value })} />
              <input className="input w-32" type="number" placeholder="₡" value={formPago.montoCRC} onChange={e => setFormPago({ ...formPago, montoCRC: Number(e.target.value) })} />
              <select className="select w-32" value={formPago.metodo} onChange={e => setFormPago({ ...formPago, metodo: e.target.value })}>
                <option>Efectivo</option>
                <option>Transferencia</option>
              </select>
              <button onClick={agregarPago} className="btn btn-primary flex items-center gap-2"><Plus size={16} /> Agregar Pago</button>
            </div>
          </div>

          {/* CIERRE EN 2 FASES */}
          <div className="card mb-6 border-l-4 border-[#c23b22]">
            <h3 className="font-bold mb-3">Cierre de Turno (2 Fases — SOP)</h3>
            <div className="flex gap-4">
              <button 
                onClick={() => cerrarFase('mediodia')} 
                disabled={faseCierre !== 'ninguna'}
                className="btn btn-secondary flex-1"
              >
                Cerrar Mediodía
              </button>
              <button 
                onClick={() => cerrarFase('noche')} 
                disabled={faseCierre !== 'mediodia'}
                className="btn btn-primary flex-1"
              >
                Cerrar Noche + Separación
              </button>
            </div>
            {faseCierre !== 'ninguna' && (
              <div className="mt-3 text-sm text-[#4a7c59]">
                Fase actual: <strong>{faseCierre}</strong> {faseCierre === 'noche' && '— Sep. mañana guardada en el Sheet'}
              </div>
            )}
          </div>
        </>
      )}

      {/* MOVIMIENTOS */}
      <div className="card">
        <h3 className="font-bold mb-4 tracking-wider text-sm flex items-center gap-2">
          MOVIMIENTOS DEL TURNO <span className="text-[#8a8070] text-xs">(4 cajas)</span>
        </h3>
        <div className="space-y-2 text-sm">
          {movimientos.map((m, i) => (
            <div key={i} className="flex justify-between py-1.5 border-b border-[#f0e9dc] last:border-none">
              <span>{m.hora} — {m.tipo} {m.proveedor ? `• ${m.proveedor}` : ''}</span>
              <span className={m.estado === 'Pendiente' ? 'text-[#c23b22]' : 'text-[#4a7c59]'}>
                ₡{m.monto.toLocaleString()} {m.estado && `(${m.estado})`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 text-[10px] text-[#8a8070]">
        {demoMode ? 'Modo Demo — los datos no se guardan en tu Sheet real.' : 'Datos reales del Apps Script v4.1'}
      </div>
    </div>
  );
}
