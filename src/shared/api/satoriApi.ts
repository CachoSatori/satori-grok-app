/**
 * Satori API Client
 * 
 * Currently supports the existing Apps Script v4.1 (same one used by the 3 old apps).
 * Starts in Demo/Mock mode for safety.
 * 
 * When ready for real data:
 * - Set demoMode = false
 * - Or pass a different backendUrl (e.g. a test Apps Script pointing to a copy of the Sheet)
 */

const DEFAULT_BACKEND_URL = 'https://script.google.com/macros/s/AKfycbz_MPh6TFtM6ToY_2CbbdHvtyKCwGg5uFPzYpw-9vcTtmtXX5BDIpnqE3KJgKtZwFBkeg/exec';
const SECRET_KEY = 'satori2026';

export interface ApiConfig {
  backendUrl?: string;
  demoMode?: boolean;
}

let config: ApiConfig = {
  backendUrl: DEFAULT_BACKEND_URL,
  demoMode: true,
};

export function configureApi(newConfig: Partial<ApiConfig>) {
  config = { ...config, ...newConfig };
}

export function getApiConfig() {
  return { ...config };
}

// Helper for calling the existing Apps Script
async function callAppsScript(action: string, params: Record<string, any> = {}) {
  if (config.demoMode) {
    // Return realistic mock data — never touches real Sheet
    return getMockData(action, params);
  }

  const url = new URL(config.backendUrl!);
  url.searchParams.set('key', SECRET_KEY);
  url.searchParams.set('action', action);

  // Most GET actions in v4.1 accept params this way
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      const val = typeof v === 'object' ? JSON.stringify(v) : String(v);
      url.searchParams.set(k, val);
    }
  });

  const res = await fetch(url.toString(), {
    method: 'GET',
    // Note: Apps Script Web Apps sometimes have CORS quirks. 
    // If you hit CORS errors in future, we can proxy or use JSONP-style.
  });

  if (!res.ok) throw new Error(`Apps Script error: ${res.status}`);
  return res.json();
}

// ═══════════════════════════════════════════════════════════════
// MOCK DATA (safe for testing)
// ═══════════════════════════════════════════════════════════════

function getMockData(action: string, params: any) {
  const now = new Date().toISOString();

  switch (action) {
    case 'getTurnos':
      return {
        ok: true,
        data: [
          { id: 't1', fecha: '2026-05-25', turno: 'mediodia', empleado: 'Dolores', estado: 'abierto', sep_diaria_crc: 620000 },
          { id: 't2', fecha: '2026-05-24', turno: 'noche', empleado: 'Rocio', estado: 'cerrado' },
        ]
      };

    case 'saveTurno':
      return { ok: true, id: 'new-turno-' + Date.now(), message: 'Turno guardado (demo)' };

    case 'getMovimientos':
      return {
        ok: true,
        data: [
          { id: 'm1', fecha: '2026-05-25', tipo: 'Egreso-Mercaderia', proveedor: 'Pescados del Pacífico', monto_crc: 128500, metodo: 'Transferencia', estado: 'Pendiente' },
          { id: 'm2', fecha: '2026-05-25', tipo: 'Egreso-Personal', monto_crc: 25000, metodo: 'Efectivo' },
        ]
      };

    case 'getEmpleados':
      return {
        ok: true,
        data: ['Dolores', 'Rocio', 'Jaime', 'Melani', 'Nacho', 'Jota']
      };

    case 'getPropinas':
      return {
        ok: true,
        data: [
          { empleado: 'Dolores', turno: 'mediodia', monto: 68000, metodo: 'efectivo' },
          { empleado: 'Rocio', turno: 'noche', monto: 52500, metodo: 'tarjeta' },
        ]
      };

    default:
      return { ok: true, data: [], message: `Mock response for ${action}` };
  }
}

// ═══════════════════════════════════════════════════════════════
// PUBLIC API (used by the modules)
// ═══════════════════════════════════════════════════════════════

export const api = {
  // Caja
  getTurnos: (params?: any) => callAppsScript('getTurnos', params),
  saveTurno: (data: any) => callAppsScript('saveTurno', { data }),

  // Propinas
  getEmpleados: () => callAppsScript('getEmpleados'),
  getPropinas: (params?: any) => callAppsScript('getPropinas', params),
  savePropina: (data: any) => callAppsScript('savePropina', { data }),

  // Dashboard (future)
  getDias: (params?: any) => callAppsScript('getDias', params),

  // Generic
  ping: () => callAppsScript('ping'),
};
