import { TrendingUp } from 'lucide-react';

/**
 * Dashboard de Ventas — Solo visible en Administración
 * Versión inicial funcional (basada en el Dashboard antiguo pero limpio y escalable)
 * Se irá enriqueciendo en fases siguientes.
 */

interface DashboardModuleProps {
  demoMode: boolean;
}

export function DashboardModule({ demoMode }: DashboardModuleProps) {
  // Datos simulados por ahora (luego se conectan a getDias / getMetas etc.)
  const kpis = {
    totalRestaurante: 2184650,
    promPax: 14820,
    pax: 147,
    salon: 1420000,
    delivery: 764650,
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp size={26} />
        <h2 className="text-xl font-bold tracking-tight">Dashboard de Ventas</h2>
        <span className="text-xs px-3 py-1 bg-[#c23b22] text-white rounded">ADMINISTRACIÓN</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="text-xs text-[#8a8070] tracking-widest">VENTAS TOTALES RESTAURANTE</div>
          <div className="text-3xl font-bold tabular-nums mt-1">₡{kpis.totalRestaurante.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-xs text-[#8a8070] tracking-widest">PROM / PAX (SALÓN)</div>
          <div className="text-3xl font-bold tabular-nums mt-1">₡{kpis.promPax.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-xs text-[#8a8070] tracking-widest">PAX TOTALES</div>
          <div className="text-3xl font-bold tabular-nums mt-1">{kpis.pax}</div>
        </div>
        <div className="card">
          <div className="text-xs text-[#8a8070] tracking-widest">% SALÓN / DELIVERY</div>
          <div className="text-3xl font-bold tabular-nums mt-1">65% / 35%</div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-bold mb-3 tracking-wider text-sm">TOP 5 PRODUCTOS (HOY)</h3>
        <div className="text-sm space-y-1 text-[#4a4030]">
          <div>1. Crispy Tuna Bites — 42 uds</div>
          <div>2. Spicy Tuna Roll — 38 uds</div>
          <div>3. Salmon Nigiri — 31 uds</div>
          <div>4. Miso Soup — 29 uds</div>
          <div>5. Edamame — 27 uds</div>
        </div>
        <p className="text-[10px] text-[#8a8070] mt-4">
          {demoMode ? 'Datos demo. Conectá backend real para información actualizada.' : 'Datos del Apps Script v4.1'}
        </p>
      </div>
    </div>
  );
}
