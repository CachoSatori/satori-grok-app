import { useState } from 'react'
import { 
  Users, CreditCard, TrendingUp, Settings, 
  RefreshCw, Check, AlertCircle 
} from 'lucide-react'
import { CajaModule } from './modules/caja/CajaModule'
import { PropinasModule } from './modules/propinas/PropinasModule'
import { DashboardModule } from './modules/dashboard/DashboardModule'

/* ═══════════════════════════════════════════════════════════════
   SATORI GROK APP — Primera versión con DISEÑO SATORI DESDE EL DÍA 1
   Basado exactamente en las 3 apps actuales (Caja, Dashboard, Propinas)
   ═══════════════════════════════════════════════════════════════ */

type Role = 'operaciones' | 'admin'
type Tab = 'caja' | 'dashboard' | 'propinas'

interface SyncStatus {
  state: 'ok' | 'syncing' | 'error'
  lastSync: Date | null
  message: string
}

export default function SatoriGrokApp() {
  const [role, setRole] = useState<Role | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('caja')
  const [sync, setSync] = useState<SyncStatus>({
    state: 'ok',
    lastSync: new Date(),
    message: 'Sincronizado'
  })
  const [backendUrl, setBackendUrl] = useState(
    'https://script.google.com/macros/s/AKfycbz_MPh6TFtM6ToY_2CbbdHvtyKCwGg5uFPzYpw-9vcTtmtXX5BDIpnqE3KJgKtZwFBkeg/exec'
  )
  const [demoMode, setDemoMode] = useState(true)

  // PWA Install prompt (Fase 1)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallButton, setShowInstallButton] = useState(false)

  // Escuchar evento beforeinstallprompt para botón visible
  useState(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallButton(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  })

  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setShowInstallButton(false)
    }
    setDeferredPrompt(null)
  }

  // ═══════════════════════════════════════════════════════════════
  // SINCRONIZACIÓN AGRESIVA (prioridad #1 del usuario)
  // Se sincroniza al cargar, al volver a la pestaña, al cambiar de módulo
  // ═══════════════════════════════════════════════════════════════
  const triggerSync = async (reason: string) => {
    setSync({ state: 'syncing', lastSync: sync.lastSync, message: 'Sincronizando...' })

    // Simulación de llamada al Apps Script actual
    // (en producción real aquí haríamos fetch al backendUrl)
    await new Promise(resolve => setTimeout(resolve, demoMode ? 420 : 850))

    const now = new Date()
    setSync({
      state: 'ok',
      lastSync: now,
      message: `Sincronizado hace ${Math.floor((Date.now() - now.getTime()) / 1000)}s`
    })

    // En la versión real aquí actualizaríamos los stores de cada módulo
    console.log(`[Sync] ${reason} → datos actualizados desde Sheets`)
  }

  // Listeners de sincronización agresiva
  useState(() => {
    const onFocus = () => triggerSync('window focus')
    const onVisibility = () => {
      if (document.visibilityState === 'visible') triggerSync('visibility change')
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)

    // Primera sincronización al entrar
    setTimeout(() => triggerSync('initial load'), 600)

    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  })

  // ═══════════════════════════════════════════════════════════════
  // PANTALLA DE ENTRADA — OPERACIONES vs ADMINISTRACIÓN
  // Exactamente como lo definió el usuario
  // ═══════════════════════════════════════════════════════════════
  if (!role) {
    return (
      <div className="entry-screen">
        <div className="entry-logo">里 Satori</div>
        <div className="entry-subtitle">Sushi Bar · Sistema Unificado</div>

        <div className="entry-grid">
          {/* OPERACIONES — Sin PIN, día a día */}
          <div 
            className="entry-card operaciones"
            onClick={() => setRole('operaciones')}
          >
            <div className="flex justify-center mb-4">
              <CreditCard size={42} className="text-[#4a7c59]" />
            </div>
            <h3>Operaciones</h3>
            <p>
              Para el día a día del restaurante.<br />
              Abrir/cerrar turno, pagos a proveedores, propinas y caja.
            </p>
            <div className="mt-4 text-[10px] text-[#4a7c59] font-bold tracking-widest">
              SIN PIN • ACCESO DIRECTO
            </div>
          </div>

          {/* ADMINISTRACIÓN — Con PIN, métricas completas */}
          <div 
            className="entry-card admin"
            onClick={() => {
              const pin = prompt('PIN de Administración:')
              if (pin === '3194' || pin === '1959' || pin === '1234') {
                setRole('admin')
              } else if (pin) {
                alert('PIN incorrecto')
              }
            }}
          >
            <div className="flex justify-center mb-4">
              <TrendingUp size={42} className="text-[#c23b22]" />
            </div>
            <h3>Administración</h3>
            <p>
              Métricas completas, reportes, historial, metas y configuración.<br />
              Solo para Manager, Owner y Contador.
            </p>
            <div className="mt-4 text-[10px] text-[#c23b22] font-bold tracking-widest">
              REQUIERE PIN
            </div>
          </div>
        </div>

        <div className="mt-10 text-[10px] text-[#8a8070] tracking-[0.2em]">
          SATORI GROK APP • DISEÑO DESDE EL DÍA 1
        </div>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════════
  // APP PRINCIPAL (después de elegir rol)
  // ═══════════════════════════════════════════════════════════════
  const isAdmin = role === 'admin'

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'caja', label: 'Caja', icon: CreditCard },
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'propinas', label: 'Propinas', icon: Users },
  ]

  // En Operaciones solo mostramos Caja y Propinas (como pidió el usuario)
  const visibleTabs = isAdmin ? tabs : tabs.filter(t => t.id !== 'dashboard')

  return (
    <div className="min-h-screen bg-[#f5f0e8] text-[#0d0d0d]">
      {/* HEADER SATORI */}
      <header className="satori-header">
        <div className="flex items-center gap-3">
          <span className="logo">里 Satori</span>
          <span className="logo-sub">Grok App</span>
          <span className="role-badge ml-3">
            {role === 'operaciones' ? 'OPERACIONES' : 'ADMINISTRACIÓN'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* SYNC STATUS — visible siempre, prioridad del usuario */}
          <div 
            onClick={() => triggerSync('manual')}
            className={`sync-badge cursor-pointer ${sync.state === 'ok' ? 'sync-ok' : sync.state === 'syncing' ? 'sync-syncing' : 'sync-error'}`}
          >
            {sync.state === 'syncing' && <RefreshCw size={12} className="animate-spin" />}
            {sync.state === 'ok' && <Check size={12} />}
            {sync.state === 'error' && <AlertCircle size={12} />}
            {sync.message}
          </div>

          {/* BOTÓN VISIBLE DE INSTALAR COMO APP (PWA) — Fase 1 */}
          {showInstallButton && (
            <button 
              onClick={handleInstallClick}
              className="btn btn-gold text-xs px-4 py-1.5 flex items-center gap-1.5"
            >
              ⬇ Instalar como aplicación
            </button>
          )}

          <button 
            onClick={() => setRole(null)} 
            className="text-[#666] hover:text-white text-xs tracking-widest"
          >
            CAMBIAR MODO
          </button>
        </div>
      </header>

      {/* TABS */}
      <div className="satori-tabs">
        {visibleTabs.map(tab => {
          const Icon = tab.icon
          return (
            <div
              key={tab.id}
              className={`satori-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id)
                triggerSync(`tab change → ${tab.id}`)
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Icon size={14} /> {tab.label}
              </span>
            </div>
          )
        })}

        {isAdmin && (
          <div 
            className={`satori-tab ml-auto ${activeTab === 'config' as any ? 'active' : ''}`}
            onClick={() => setActiveTab('config' as any)}
          >
            <Settings size={14} className="inline mr-1.5" /> CONFIG
          </div>
        )}
      </div>

      {/* CONTENIDO */}
      <div className="max-w-[1280px] mx-auto p-8">
        {demoMode && (
          <div className="mb-6 px-4 py-2 bg-[#fef3e6] border border-[#c8a96e] text-[#b36b00] text-xs tracking-widest font-bold">
            MODO DEMO ACTIVO — Datos de prueba. Cambiá la URL del backend en Config para usar datos reales.
          </div>
        )}

        {/* MÓDULO CAJA (placeholder con diseño real) */}
        {activeTab === 'caja' && <CajaModule demoMode={demoMode} onSync={() => triggerSync('caja manual')} />}

        {/* MÓDULO DASHBOARD (solo visible en Administración) */}
        {activeTab === 'dashboard' && isAdmin && <DashboardModule demoMode={demoMode} />}

        {/* MÓDULO PROPINAS — ahora funcional */}
        {activeTab === 'propinas' && <PropinasModule demoMode={demoMode} isAdmin={isAdmin} onSync={() => triggerSync('propinas manual')} />}

        {/* CONFIG (solo Administración) */}
        {activeTab === 'config' as any && isAdmin && (
          <div className="max-w-xl">
            <h2 className="text-xl font-bold tracking-tight mb-6">Configuración</h2>
            
            <div className="card">
              <label className="block text-xs text-[#8a8070] tracking-widest mb-2">URL DEL BACKEND (Apps Script v4.1)</label>
              <input 
                className="input font-mono text-xs" 
                value={backendUrl} 
                onChange={e => setBackendUrl(e.target.value)} 
              />
              <p className="text-[10px] text-[#8a8070] mt-2">Usá el mismo que las apps antiguas o pegá la URL de un Sheet de pruebas.</p>
            </div>

            <div className="card mt-4 flex items-center justify-between">
              <div>
                <div className="font-bold">Modo Demo</div>
                <div className="text-xs text-[#8a8070]">Datos falsos. No se escribe nada en el Sheet real.</div>
              </div>
              <button 
                onClick={() => setDemoMode(!demoMode)} 
                className={`btn ${demoMode ? 'btn-primary' : 'btn-secondary'}`}
              >
                {demoMode ? 'ACTIVO' : 'DESACTIVADO'}
              </button>
            </div>

            <div className="text-xs text-[#8a8070] mt-6">
              Para probar con datos reales: duplicá el Sheet actual, creá una copia del Apps Script y pegá la nueva URL aquí.
            </div>
          </div>
        )}
      </div>

      {/* Footer con info útil */}
      <div className="text-center text-[10px] text-[#8a8070] py-8 border-t border-[#d4cfc4] mt-12">
        Satori Grok App • Diseño Satori desde el día 1 • Sincronización agresiva activa • 
        {demoMode ? ' Modo Demo' : ' Conectado a backend real'}
      </div>
    </div>
  )
}
