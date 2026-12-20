import React, { useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

import TopBar from './components/TopBar';
import WelcomeHeader from './components/WelcomeHeader';
import KPICards from './components/KPICards';
import { BATCH_DATA } from './components/TransactionRiskAnalysis';
import SwitchTelemetryHUD from './components/SwitchTelemetryHUD';
import QuickActions from './components/QuickActions';
import ActiveThreatMatrix from './components/ActiveThreatMatrix';
import HeroStatementBanner from './components/HeroStatementBanner';
import UpiSignalOrchestrator from './components/UpiSignalOrchestrator';
import LandingShowcase from './components/LandingShowcase';
import FluidBackground from './components/FluidBackground';
import NewCaseModal from './components/NewCaseModal';
import LoginPage from './pages/LoginPage';
import { authClient, normalizeAuthUser } from './lib/authClient';
import NotificationsPanel from './components/NotificationsPanel';
import UploadModal from './components/UploadModal';
import GuidedTour from './components/GuidedTour';
import SimulationControlPanel from './components/SimulationControlPanel';
import LiveFraudGraph from './components/LiveFraudGraph';
import CaseCategoryDistribution from './components/CaseCategoryDistribution';
import LiveCaseFeed from './components/LiveCaseFeed';

import TransactionsPage from './pages/TransactionsPage';
import CasesPage, { INITIAL_CASES } from './pages/CasesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AlertsPage from './pages/AlertsPage';
import AboutPage from './pages/AboutPage';
import SettingsPage from './pages/SettingsPage';

import {
  checkBackendHealth,
  getTransactions,
  saveTransaction,
  updateTransactionStatus,
  createCase,
} from './services/api';

import {
  sseManager,
  startSimulation,
  pauseSimulation,
  resetSimulation,
  configureSimulation,
  getDashboardStats,
  getFraudTimeline,
  getCases,
  getAlerts,
  markAlertRead,
  markAllAlertsRead,
} from './services/simulationService';

// ── Nav routing ───────────────────────────────────────────────────────────────
const NAV_PATHS = {
  home: '/',
  transactions: '/transactions',
  cases: '/cases',
  analytics: '/analytics',
  alerts: '/alerts',
  about: '/about',
  settings: '/settings',
};
const PATH_TO_NAV = Object.fromEntries(Object.entries(NAV_PATHS).map(([k, v]) => [v, k]));

// ── Auth guard ────────────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  const loggedIn = sessionStorage.getItem('fg_auth') === '1';
  return loggedIn ? children : <Navigate to="/login" replace />;
}

// ── Main dashboard shell ──────────────────────────────────────────────────────
function DashboardShell({
  theme, onThemeChange,
  transactions, onCaseCreated, onStatusChange, onLogout, onToast,
  isLoggedIn = false,
  onLoginSuccess,
  // Simulation props
  simStatus, simRate, simScenario,
  simEventsGenerated, simCasesRegistered, simFraudEvents,
  simLoading,
  onSimStart, onSimPause, onSimReset, onSimSpeedChange, onSimScenarioChange,
  // Live data
  liveStats, liveTimeline, liveCases, liveAlerts,
  onMarkAllRead,
  onMarkAlertRead,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [dialog, setDialog] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Clear search when navigating to pages that don't use global search
  useEffect(() => {
    if (location.pathname === '/settings' || location.pathname === '/analytics' || location.pathname === '/about') {
      setSearchQuery('');
    }
  }, [location.pathname]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [tourOpen, setTourOpen] = useState(false);

  // ── Simulation Mode State ──
  const [simulationMode, setSimulationMode] = useState(() => {
    return location.pathname !== '/' && location.pathname !== '/login' && location.pathname !== '/about';
  });

  useEffect(() => {
    if (location.pathname === '/about') {
      setSimulationMode(false);
      return;
    }
    if (location.pathname !== '/' && location.pathname !== '/login') {
      setSimulationMode(true);
    }
  }, [location.pathname]);

  const handleToggleSimulation = (active, scenarioId) => {
    setSimulationMode(active);
    if (!active) {
      navigate('/');
      onSimPause?.();
    } else {
      const targetScenario = scenarioId || 'rat_session_takeover';
      onSimStart?.(targetScenario);
    }
  };
  const [user, setUser] = useState(() => {
    try {
      const u = JSON.parse(sessionStorage.getItem('fg_user') || '{}');
      return {
        name: u.name || 'Mohit',
        initials: u.initials || 'MS',
        email: u.email || 'admin@fraudguard.io',
      };
    } catch {
      return { name: 'Mohit', initials: 'MS', email: 'admin@fraudguard.io' };
    }
  });

  const handleUserChange = (newUser) => {
    setUser(newUser);
    sessionStorage.setItem('fg_user', JSON.stringify(newUser));
  };

  const handleLoginSuccess = (newUser) => {
    setUser(newUser);
    onLoginSuccess?.(newUser);
  };

  const activeNav = PATH_TO_NAV[location.pathname] || 'home';
  const isDark = theme === 'dark';
  const unreadAlertCount = liveAlerts.filter(a => !a.read).length;

  useEffect(() => { setMobileNavOpen(false); }, [location.pathname]);

  const handleNavChange = (id) => navigate(NAV_PATHS[id] || '/');
  const openCase = () => setDialog('case');

  const handleQuickAction = (action) => {
    if (action === 'New Case') return setDialog('case');
    if (action === 'Upload Data') return setDialog('upload');
    if (action === 'View Analytics') return navigate('/analytics');
    if (action === 'Security Alerts' || action === 'Alerts') return navigate('/alerts');
    if (action === 'Transactions' || action === 'Transaction Logs') return navigate('/transactions');
    if (action === 'Settings') return navigate('/settings');
    onToast?.(`${action} opened`);
  };

  return (
    <div className="min-h-screen relative">
      <FluidBackground />

      <div className="app-main relative z-10 min-h-screen px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex flex-col gap-3 max-w-[1680px] mx-auto w-full">
        <TopBar
          user={user}
          isLoggedIn={isLoggedIn}
          onLoginSuccess={handleLoginSuccess}
          simulationMode={simulationMode}
          onToggleSimulation={handleToggleSimulation}
          activePath={location.pathname}
          onNavigate={(path) => navigate(path)}
          searchQuery={searchQuery}
          onSearch={(q) => setSearchQuery(q)}
          onNewCase={openCase}
          onNotify={() => setNotifOpen(true)}
          theme={theme}
          onThemeChange={onThemeChange}
          onLogout={onLogout}
          unreadAlertCount={unreadAlertCount}
          transactions={transactions && transactions.length > 0 ? transactions : BATCH_DATA}
          cases={liveCases.length > 0 ? [...liveCases, ...INITIAL_CASES] : INITIAL_CASES}
          alerts={liveAlerts}
          onSelectTx={(tx) => setSelectedTx(tx)}
          onSelectCase={() => navigate('/cases')}
          onSelectAlert={() => setNotifOpen(true)}
        />

        <main className="flex-1 min-w-0">
          <Routes>
            {/* Home / Dashboard & /login */}
            <Route path="/" element={
              <div className="flex flex-col gap-5">
                {/* Landing page components are ONLY shown when NOT in demo/simulation mode */}
                {!simulationMode && (
                  <>
                    <HeroStatementBanner
                      isSimActive={simulationMode}
                      onStartSim={() => handleToggleSimulation(!simulationMode)}
                      onExploreCases={() => {
                        handleToggleSimulation(true);
                        navigate('/cases');
                      }}
                      onOpenNewCase={openCase}
                    />

                    {/* Multi-Stream UPI Signal Convergence & Phone Radar Animation */}
                    <UpiSignalOrchestrator />

                    {/* High-impact presentation showcase */}
                    <LandingShowcase
                      onLaunchSimulation={(scenarioId) => handleToggleSimulation(true, scenarioId)}
                    />
                  </>
                )}

                {/* Dashboard elements are ONLY present in simulation/demo mode */}
                {simulationMode && (
                  <div className="simulation-enter-fresh dashboard-columns grid grid-cols-1 xl:grid-cols-12 gap-5">
                    {/* Left column (8/12) */}
                    <div className="min-w-0 xl:col-span-8 flex flex-col gap-4">
                      <WelcomeHeader user={user} />
                      <div className="dashboard-kpis mb-0">
                        <KPICards liveStats={liveStats} />
                      </div>
                      {/* Live Visualizations: Simulation vs ML Detection Timeline & Case Category Distribution */}
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                        <LiveFraudGraph data={liveTimeline} isDark={isDark} />
                        <CaseCategoryDistribution
                          cases={liveCases.length > 0 ? liveCases : INITIAL_CASES}
                          isDark={isDark}
                        />
                      </div>
                      {/* Live Case Feed moved into primary main column */}
                      <LiveCaseFeed
                        cases={liveCases.length > 0 ? liveCases : INITIAL_CASES}
                        onViewAll={() => navigate('/cases')}
                      />
                    </div>

                    {/* Right column (4/12) */}
                    <div className="min-w-0 xl:col-span-4 flex flex-col gap-4">
                      <SwitchTelemetryHUD />
                      {/* Simulation Control Panel */}
                      <SimulationControlPanel
                        status={simStatus}
                        eventsGenerated={simEventsGenerated}
                        casesRegistered={simCasesRegistered}
                        fraudEvents={simFraudEvents}
                        rate={simRate}
                        scenario={simScenario}
                        loading={simLoading}
                        onStart={onSimStart}
                        onPause={onSimPause}
                        onReset={onSimReset}
                        onSpeedChange={onSimSpeedChange}
                        onScenarioChange={onSimScenarioChange}
                      />
                      <QuickActions onAction={handleQuickAction} />
                      <ActiveThreatMatrix />
                    </div>
                  </div>
                )}
              </div>
            } />

            <Route path="/login" element={
              <div className="flex flex-col gap-5">
                {!simulationMode && (
                  <>
                    <HeroStatementBanner isSimActive={simulationMode} />
                    <UpiSignalOrchestrator />
                    <LandingShowcase
                      onLaunchSimulation={(scenarioId) => handleToggleSimulation(true, scenarioId)}
                    />
                  </>
                )}
                <LoginPage
                  initialMode="login"
                  theme={theme}
                  onLogin={onLoginSuccess}
                />
              </div>
            } />

            <Route path="/signup" element={
              <div className="flex flex-col gap-5">
                {!simulationMode && (
                  <>
                    <HeroStatementBanner isSimActive={simulationMode} />
                    <UpiSignalOrchestrator />
                    <LandingShowcase
                      onLaunchSimulation={(scenarioId) => handleToggleSimulation(true, scenarioId)}
                    />
                  </>
                )}
                <LoginPage
                  initialMode="signup"
                  theme={theme}
                  onLogin={onLoginSuccess}
                />
              </div>
            } />

            <Route path="/transactions" element={
              <TransactionsPage
                transactions={transactions}
                onAction={onToast}
                onOpenNewCase={openCase}
                onOpenUpload={() => setDialog('upload')}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                onSelectTx={(tx) => setSelectedTx(tx)}
              />
            } />

            <Route path="/cases" element={
              <CasesPage
                onOpenNewCase={openCase}
                onToast={onToast}
                liveCases={liveCases}
                searchQueryProp={searchQuery}
              />
            } />

            <Route path="/analytics" element={<AnalyticsPage />} />

            <Route path="/alerts" element={
              <AlertsPage
                onToast={onToast}
                liveAlerts={liveAlerts}
                onMarkAllRead={onMarkAllRead}
                onMarkAlertRead={onMarkAlertRead}
                searchQueryProp={searchQuery}
              />
            } />

            <Route path="/about" element={<AboutPage />} />

            <Route path="/settings" element={
              <SettingsPage
                theme={theme}
                onThemeChange={onThemeChange}
                onLogout={onLogout}
                onToast={onToast}
                user={user}
                onUserChange={handleUserChange}
              />
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Guided Tour */}
      <GuidedTour isOpen={tourOpen} onClose={() => setTourOpen(false)} />

      {/* Modals & Panels */}
      <NewCaseModal
        isOpen={dialog === 'case'}
        onClose={() => setDialog(null)}
        onCaseCreated={onCaseCreated}
        onToast={onToast}
      />

      <UploadModal
        isOpen={dialog === 'upload'}
        onClose={() => setDialog(null)}
        onToast={onToast}
      />

      <NotificationsPanel
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        liveAlerts={liveAlerts.length > 0 ? liveAlerts : null}
        onMarkAllRead={onMarkAllRead}
        onMarkAlertRead={onMarkAlertRead}
      />

      {/* Transaction detail drawer */}
      {selectedTx && (
        <React.Suspense fallback={null}>
          <TxDrawerLazy
            tx={selectedTx}
            onClose={() => setSelectedTx(null)}
            onStatusChange={(id, status) => {
              onStatusChange?.(id, status);
              setSelectedTx(prev => prev ? { ...prev, status } : null);
            }}
          />
        </React.Suspense>
      )}

      {/* Safety / other dialogs */}
      {dialog && dialog !== 'case' && dialog !== 'upload' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B3A]/35 p-4" role="dialog" aria-modal="true" onMouseDown={() => setDialog(null)}>
          <div className="glass-card-strong w-full max-w-md" style={{ padding: '28px 28px' }} onMouseDown={e => e.stopPropagation()}>
            <h2 className="text-[20px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)]">
              {dialog === 'safety' ? 'FraudGuard Safety Guide' : 'Panel'}
            </h2>
            <p className="mt-2 text-[13px] leading-6 text-[#52698F] dark:text-[#94A3B8]">
              {dialog === 'safety' ? 'Together for a safer digital world. Use data. Find the truth. Prevent fraud. Stay alert, stay ahead.' : 'This panel is in progress.'}
            </p>
            <div className="mt-5 flex justify-end">
              <button onClick={() => setDialog(null)} className="btn-primary h-[38px] px-5 text-[13px] rounded-xl cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Lazy drawer
const TransactionDetailDrawer = React.lazy(() => import('./components/TransactionDetailDrawer'));
function TxDrawerLazy({ tx, onClose, onStatusChange }) {
  return <TransactionDetailDrawer tx={tx} onClose={onClose} onStatusChange={onStatusChange} />;
}


// ═══════════════════════════════════════════════════════════════════════════════
//  Root App — wires simulation state, SSE, and live data
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState('light');
  const [toast, setToast] = useState('');
  const [transactions, setTransactions] = useState(null);

  // ── Simulation state ───────────────────────────────────────────────────────
  const [simStatus, setSimStatus] = useState('STOPPED');
  const [simRate, setSimRate] = useState(20);
  const [simScenario, setSimScenario] = useState('normal');
  const [simEventsGenerated, setSimEventsGenerated] = useState(0);
  const [simCasesRegistered, setSimCasesRegistered] = useState(0);
  const [simFraudEvents, setSimFraudEvents] = useState(0);
  const [simLoading, setSimLoading] = useState(false);

  // ── Live data ──────────────────────────────────────────────────────────────
  const [liveStats, setLiveStats] = useState(null);
  const [liveTimeline, setLiveTimeline] = useState([]);
  const [liveCases, setLiveCases] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);

  // Restore Better Auth session (e.g., after Google OAuth redirect)
  useEffect(() => {
    let active = true;
    authClient
      .getSession()
      .then((res) => {
        if (!active || !res?.data?.user) return;
        const normalized = normalizeAuthUser(res.data.user);
        setUser(normalized);
        setIsLoggedIn(true);
        sessionStorage.setItem('fg_auth', '1');
        sessionStorage.setItem('fg_user', JSON.stringify(normalized));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // ── Theme effect & synchronized circular View Transition ─────────────────
  const applyThemeToDom = useCallback((nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, applyThemeToDom]);

  const handleThemeChange = useCallback((nextTheme, origin) => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || prefersReducedMotion || !origin) {
      setTheme(nextTheme);
      return;
    }

    const { x, y } = origin;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      applyThemeToDom(nextTheme);
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1450,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  }, [applyThemeToDom]);

  // ── Toast auto-clear ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // ── Apply simulation status update ─────────────────────────────────────────
  const applySimStatus = useCallback((data) => {
    if (!data) return;
    if (data.status) setSimStatus(data.status);
    if (data.rate !== undefined) setSimRate(data.rate);
    if (data.scenario) setSimScenario(data.scenario);
    if (data.events_generated !== undefined) setSimEventsGenerated(data.events_generated);
    if (data.cases_registered !== undefined) setSimCasesRegistered(data.cases_registered);
    if (data.fraud_events !== undefined) setSimFraudEvents(data.fraud_events);
  }, []);

  // ── Fetch timeline and cases periodically ─────────────────────────────────
  const refreshTimeline = useCallback(async () => {
    const res = await getFraudTimeline(20);
    if (res.success && res.timeline) setLiveTimeline(res.timeline);
  }, []);

  const refreshCases = useCallback(async () => {
    const res = await getCases(50);
    if (res.success && res.cases) setLiveCases(res.cases);
  }, []);

  const refreshAlerts = useCallback(async () => {
    const res = await getAlerts(50);
    if (res.success && res.alerts) setLiveAlerts(res.alerts);
  }, []);

  // ── SSE setup ──────────────────────────────────────────────────────────────
  useEffect(() => {
    sseManager
      .on('connected', () => {
        // Fetch initial data on SSE connect
        refreshTimeline();
        refreshCases();
        refreshAlerts();
      })
      .on('status', (data) => {
        applySimStatus(data);
      })
      .on('stats', (data) => {
        if (data) setLiveStats(data);
      })
      .on('case', (data) => {
        if (data?.id) {
          setLiveCases(prev => {
            const exists = prev.some(c => c.id === data.id);
            return exists ? prev : [data, ...prev];
          });
          setSimCasesRegistered(prev => prev + 1);
        }
        // Refresh timeline when a case arrives
        refreshTimeline();
      })
      .on('alert', (data) => {
        if (data?.id) {
          setLiveAlerts(prev => {
            const exists = prev.some(a => a.id === data.id);
            return exists ? prev : [data, ...prev];
          });
          const cleanTitle = (data.title || 'High-risk alert')
            .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '')
            .trim();
          announce(`${cleanTitle} — ${data.amount || ''}`);
        }
      })
      .on('transaction', (data) => {
        if (data) {
          setSimEventsGenerated(prev => prev + 1);
          if (data.ground_truth === 'FRAUD') {
            setSimFraudEvents(prev => prev + 1);
          }
          // Add to transactions list
          if (data.id) {
            // Use probability-based label so signal aligns with the visible risk score
            const p = data.fraud_probability || 0;
            const sigLabel = p >= 0.9 ? 'FRAUD' : p >= 0.35 ? 'SUSPECT' : 'CLEAR';
            const tx = {
              id: data.id,
              timestamp: 'Just now',
              created_at: data.timestamp || new Date().toISOString(),
              amount: data.amount,
              type: data.type,
              score: data.score || data.fraud_probability,
              risk: data.risk,
              signal: `[SIM] ML ${sigLabel} (p=${p.toFixed(3)})`,
              status: data.status,
              is_synthetic: true,
              ground_truth: data.ground_truth,
              model_prediction: data.model_prediction,
            };
            setTransactions(prev => {
              if (!prev) return [tx];
              // Deduplicate: skip if this tx ID is already in state
              if (prev.some(t => t.id === tx.id)) return prev;
              return [tx, ...prev];
            });
          }
        }
      })
      .on('timeline_point', () => {
        refreshTimeline();
      })
      .on('heartbeat', () => {
        // Keep-alive received
      });

    sseManager.connect();

    return () => {
      sseManager.disconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Initial data load ──────────────────────────────────────────────────────
  useEffect(() => {
    checkBackendHealth().then((res) => {
      if (res.success && res.model_loaded) {
        console.log(`[FraudGuard] Connected to Flask ML model (Threshold: ${res.fraud_threshold})`);
      }
    });

    getTransactions().then((res) => {
      if (res.success && res.transactions?.length > 0) {
        setTransactions(res.transactions);
      }
    });

    getDashboardStats().then((res) => {
      if (res.success) {
        const { simulation, ...stats } = res;
        if (Object.keys(stats).some(k => stats[k] > 0)) {
          setLiveStats(stats);
        }
        if (simulation) applySimStatus(simulation);
      }
    });

    refreshCases();
    refreshAlerts();
    refreshTimeline();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem('fg_auth') === '1';
  });

  const announce = (msg) => setToast(msg);

  const handleLoginSuccess = (userObj) => {
    setIsLoggedIn(true);
    announce(`Signed in as ${userObj?.name || 'Analyst'}`);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('fg_auth');
    sessionStorage.removeItem('fg_user');
    setIsLoggedIn(false);
    announce('Signed out successfully');
  };

  const handleCaseCreated = async (newTx) => {
    setTransactions(prev => (prev ? [newTx, ...prev] : [newTx]));
    const resTx = await saveTransaction(newTx);
    if (!resTx.success) {
      console.warn('[FraudGuard] Failed to save transaction to SQLite:', resTx.error);
    }

    const caseId = `CASE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCase = {
      id: caseId,
      transaction_id: newTx.id,
      customer_id: newTx.customer_id || 'CUST-MANUAL',
      amount: newTx.amount,
      amount_raw: parseFloat(String(newTx.amount).replace(/[^0-9.]/g, '') || 0),
      payment_method: newTx.payment_method || newTx.type || 'UPI',
      location: newTx.raw_data?.state || 'Maharashtra',
      device_type: newTx.raw_data?.device_type || 'Android',
      risk_level: newTx.risk || 'low',
      risk_tier: newTx.risk_tier || 'LOW RISK',
      action: newTx.action || 'AUTO-APPROVE',
      fraud_probability: newTx.score || 0,
      prediction: newTx.risk === 'high' ? 'FRAUD' : 'LEGITIMATE',
      ground_truth: '',
      status: newTx.status === 'Flagged' ? 'Under Review' : 'Open',
      source: 'MANUAL',
      analyst: 'Mohit S.',
      summary: newTx.signal || `[MANUAL] Scored ${newTx.amount} via ${newTx.type}`,
      created_at: newTx.created_at || new Date().toISOString(),
      isSimulation: false,
    };

    setLiveCases(prev => [newCase, ...(prev || [])]);
    const resCase = await createCase(newCase);
    if (!resCase.success) {
      console.warn('[FraudGuard] Failed to save case to SQLite:', resCase.error);
    }
  };

  const handleStatusChange = async (txId, newStatus) => {
    setTransactions(prev =>
      prev ? prev.map(t => (t.id === txId ? { ...t, status: newStatus } : t)) : prev
    );
    await updateTransactionStatus(txId, newStatus);
  };

  // ── Simulation controls ────────────────────────────────────────────────────
  const handleSimStart = useCallback(async (scenarioOverride) => {
    setSimLoading(true);
    try {
      const activeScenario = typeof scenarioOverride === 'string' ? scenarioOverride : simScenario;
      if (typeof scenarioOverride === 'string' && scenarioOverride !== simScenario) {
        setSimScenario(scenarioOverride);
      }
      const res = await startSimulation({ rate: simRate, scenario: activeScenario });
      if (res && res.success) {
        applySimStatus(res);
        refreshTimeline();
        refreshCases();
        refreshAlerts();
      } else if (res && res.error) {
        announce(`Simulation: ${res.error}`);
      }
    } catch (err) {
      announce(`Connection error: ${err.message}`);
    } finally {
      setSimLoading(false);
    }
  }, [simRate, simScenario, applySimStatus, refreshTimeline, refreshCases, refreshAlerts]);

  // ── Fallback Polling: Sync live stats and timeline if simulation is RUNNING ──────────────
  useEffect(() => {
    if (simStatus !== 'RUNNING') return undefined;

    const interval = setInterval(async () => {
      try {
        const stats = await getDashboardStats();
        if (stats && stats.success) {
          setLiveStats(stats);
          if (stats.simulation) {
            applySimStatus(stats.simulation);
          }
        }
        refreshTimeline();
      } catch {
        // silent fallback
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [simStatus, applySimStatus, refreshTimeline]);

  const handleSimPause = useCallback(async () => {
    const res = await pauseSimulation();
    if (res.success) applySimStatus(res);
  }, [applySimStatus]);

  const handleSimReset = useCallback(async () => {
    const res = await resetSimulation();
    if (res.success) {
      applySimStatus(res);
      setLiveTimeline([]);
      setLiveCases([]);
      setLiveAlerts([]);
      setLiveStats(null);
    }
  }, [applySimStatus]);

  const handleSimSpeedChange = useCallback(async (val) => {
    setSimRate(val);
    if (simStatus === 'RUNNING' || simStatus === 'PAUSED') {
      await configureSimulation({ rate: val });
    }
  }, [simStatus]);

  const handleSimScenarioChange = useCallback(async (val) => {
    setSimScenario(val);
    if (simStatus === 'RUNNING' || simStatus === 'PAUSED') {
      await configureSimulation({ scenario: val });
    }
  }, [simStatus]);

  const handleMarkAllRead = useCallback(async () => {
    // 1. Optimistically update local states immediately
    setLiveAlerts(prev => prev.map(a => ({ ...a, read: 1 })));
    setLiveStats(prev => prev ? { ...prev, active_alerts: 0 } : prev);
    announce('All alerts marked as read');

    // 2. Call backend
    const res = await markAllAlertsRead();
    if (res && res.stats) {
      setLiveStats(res.stats);
    }
  }, []);

  const handleMarkAlertRead = useCallback(async (alertId) => {
    setLiveAlerts(prev => prev.map(a => a.id === alertId ? { ...a, read: 1 } : a));
    setLiveStats(prev => prev ? { ...prev, active_alerts: Math.max(0, (prev.active_alerts || 1) - 1) } : prev);
    const res = await markAlertRead(alertId);
    if (res && res.stats) {
      setLiveStats(res.stats);
    }
  }, []);

  return (
    <>
      <Routes>
        <Route path="/*" element={
          <DashboardShell
            isLoggedIn={isLoggedIn}
            onLoginSuccess={handleLoginSuccess}
            theme={theme}
            onThemeChange={handleThemeChange}
            transactions={transactions}
            onCaseCreated={handleCaseCreated}
            onStatusChange={handleStatusChange}
            onLogout={handleLogout}
            onToast={announce}
            // Simulation
            simStatus={simStatus}
            simRate={simRate}
            simScenario={simScenario}
            simEventsGenerated={simEventsGenerated}
            simCasesRegistered={simCasesRegistered}
            simFraudEvents={simFraudEvents}
            simLoading={simLoading}
            onSimStart={handleSimStart}
            onSimPause={handleSimPause}
            onSimReset={handleSimReset}
            onSimSpeedChange={handleSimSpeedChange}
            onSimScenarioChange={handleSimScenarioChange}
            // Live data
            liveStats={liveStats}
            liveTimeline={liveTimeline}
            liveCases={liveCases}
            liveAlerts={liveAlerts}
            onMarkAllRead={handleMarkAllRead}
            onMarkAlertRead={handleMarkAlertRead}
          />
        } />
      </Routes>

      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded-xl bg-[#0B1B3A] px-4 py-3 text-sm font-medium text-white shadow-xl" style={{ animation: 'toastFadeInUp 0.25s ease both' }}>
          {typeof toast === 'string' ? toast.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim() : toast}
        </div>
      )}

      <style>{`
        @keyframes toastFadeInUp {
          from { opacity: 0; transform: translate(-50%, 12px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </>
  );
}
