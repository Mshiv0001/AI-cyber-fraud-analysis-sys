import React, { useEffect, useRef, useState, useMemo, useLayoutEffect, useCallback } from 'react';
import {
  Shield, Home, ArrowLeftRight, Briefcase, BarChart3, Bell, Settings,
  Search, Plus, Sun, Moon, ChevronDown, Menu, X, LogOut, LogIn, Zap, Mail, Info, XCircle
} from 'lucide-react';
import ContactModal from './ContactModal';
import LoginModal from './LoginModal';

const NAV_LINKS = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: Home },
  { id: 'transactions', label: 'Txns', path: '/transactions', icon: ArrowLeftRight },
  { id: 'cases', label: 'Cases', path: '/cases', icon: Briefcase },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', path: '/settings', icon: Settings, iconOnly: true },
];

function getRiskBadge(risk) {
  const r = (risk || '').toLowerCase();
  if (r === 'high' || r === 'critical') return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30';
  if (r === 'medium') return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30';
  return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
}

function getStatusBadge(status) {
  const s = (status || '').toLowerCase();
  if (s === 'open') return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30';
  if (s.includes('review')) return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30';
  return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
}

export default function TopBar({
  user = { name: 'Mohit', initials: 'MS', email: 'admin@fraudguard.io' },
  isLoggedIn = false,
  onLoginSuccess,
  simulationMode = false,
  onToggleSimulation,
  activePath = '/',
  onNavigate,
  onNewCase,
  onNotify,
  theme = 'dark',
  onThemeChange,
  onLogout,
  onSearch,
  searchQuery = '',
  unreadAlertCount = 0,
  transactions = [],
  cases = [],
  onSelectTx,
}) {
  const [query, setQuery] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const inputRef = useRef(null);
  const profileRef = useRef(null);
  const searchContainerRef = useRef(null);

  // ── Hardware-accelerated sliding active pill indicator state ──
  const navRef = useRef(null);
  const tabRefs = useRef({});
  const [sliderStyle, setSliderStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const [isReady, setIsReady] = useState(false);
  const hasMountedRef = useRef(false);

  const updateSlider = useCallback((skipAnimation = false) => {
    const activeLink = NAV_LINKS.find(
      item => activePath === item.path || (item.path !== '/' && activePath?.startsWith(item.path))
    );

    if (activeLink && tabRefs.current[activeLink.id]) {
      const el = tabRefs.current[activeLink.id];
      if (el && el.offsetWidth > 0) {
        if (skipAnimation) {
          setIsReady(false);
        }
        setSliderStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
          opacity: 1,
        });
        if (skipAnimation) {
          requestAnimationFrame(() => {
            setIsReady(true);
            hasMountedRef.current = true;
          });
        } else if (!hasMountedRef.current) {
          requestAnimationFrame(() => {
            hasMountedRef.current = true;
            setIsReady(true);
          });
        }
        return;
      }
    }
    setSliderStyle(prev => ({ ...prev, opacity: 0 }));
  }, [activePath]);

  useLayoutEffect(() => {
    if (simulationMode) {
      updateSlider(true);
      const raf = requestAnimationFrame(() => {
        updateSlider(true);
      });
      return () => cancelAnimationFrame(raf);
    } else {
      hasMountedRef.current = false;
      setIsReady(false);
      setSliderStyle({ left: 0, width: 0, opacity: 0 });
    }
  }, [simulationMode, updateSlider]);

  useLayoutEffect(() => {
    updateSlider(false);
  }, [updateSlider]);

  useEffect(() => {
    if (!simulationMode) return;

    const handleResize = () => updateSlider(false);
    window.addEventListener('resize', handleResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => updateSlider(false));
    }
    let ro;
    if (navRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateSlider(false));
      ro.observe(navRef.current);
    }
    const timer = setTimeout(() => updateSlider(true), 30);
    return () => {
      window.removeEventListener('resize', handleResize);
      ro?.disconnect();
      clearTimeout(timer);
    };
  }, [simulationMode, updateSlider]);

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        if (query.trim()) setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onSearch?.(val);
    setSearchOpen(Boolean(val.trim()));
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(true);
  };

  // Instant fuzzy filter
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const matchedTx = (transactions || []).filter(tx =>
      (tx.id || '').toLowerCase().includes(q) ||
      (tx.sender || '').toLowerCase().includes(q) ||
      (tx.receiver || '').toLowerCase().includes(q) ||
      (tx.amount || '').toString().includes(q)
    ).slice(0, 5);

    const matchedCases = (cases || []).filter(c =>
      (c.id || '').toLowerCase().includes(q) ||
      (c.summary || '').toLowerCase().includes(q) ||
      (c.priority || '').toLowerCase().includes(q)
    ).slice(0, 4);

    return {
      transactions: matchedTx,
      cases: matchedCases,
    };
  }, [query, transactions, cases]);

  return (
    <header className="app-navbar sticky top-3 z-40 w-full mb-3 pointer-events-none select-none relative">
      {/* ── Extended Hero Ambiance Glow directly behind Floating Islands ── */}
      <div
        className="absolute -top-16 left-1/2 -translate-x-1/2 w-[90vw] max-w-[1250px] h-[200px] rounded-full blur-[80px] pointer-events-none opacity-60 dark:opacity-35 -z-10"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(168, 85, 247, 0.40) 0%, rgba(129, 140, 248, 0.28) 45%, rgba(6, 182, 212, 0.28) 85%, transparent 100%)',
        }}
      />

      <div className="flex items-center justify-between gap-1.5 lg:gap-2 w-full max-w-[1440px] mx-auto px-1 sm:px-2">
        {/* ── Island 1: Floating Brand Capsule + Demo & About (Liquid Glass) ── */}
        <div className="pointer-events-auto h-[50px] pl-3 sm:pl-3.5 pr-2 sm:pr-2.5 rounded-full liquid-glass-island flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => onNavigate?.('/')}
            className="flex items-center gap-2 h-[38px] text-left cursor-pointer rounded-full"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#6366F1] to-[#06B6D4] flex items-center justify-center text-white shadow-sm shrink-0">
              <Shield className="w-4 h-4" strokeWidth={2.2} />
            </div>
            <span className="text-[15.5px] sm:text-[17px] font-extrabold text-slate-900 dark:text-white tracking-tight font-[family-name:var(--font-display)] block leading-none">
              FraudGuard
            </span>
          </button>

          {/* Subtle Vertical Divider */}
          <div className="w-[1px] h-5 bg-slate-300/70 dark:bg-white/15 mx-0.5" />

          {/* Demo Button (Left Side) */}
          <button
            onClick={() => onToggleSimulation?.(!simulationMode)}
            className={`flex items-center gap-1.5 h-[36px] px-2.5 sm:px-3 rounded-full text-[12px] font-bold text-white shadow-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shrink-0 ${
              simulationMode ? 'ring-2 ring-rose-400/60' : ''
            }`}
            style={{
              background: simulationMode
                ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 50%, #B91C1C 100%)'
                : 'linear-gradient(135deg, #6366F1 0%, #3B82F6 45%, #06B6D4 100%)',
              boxShadow: simulationMode
                ? '0 4px 18px rgba(239, 68, 68, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.45)'
                : '0 4px 18px rgba(99, 102, 241, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
            }}
            title={simulationMode ? "Exit Demo Mode" : "Launch Interactive Demo"}
          >
            {simulationMode ? (
              <XCircle className="w-3.5 h-3.5 text-white" />
            ) : (
              <Zap className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{simulationMode ? 'Exit Demo' : 'Demo'}</span>
          </button>

          {/* About Page Button (Beside Demo) */}
          <button
            onClick={() => onNavigate?.('/about')}
            className={`flex items-center gap-1.5 h-[36px] px-2.5 sm:px-3 rounded-full liquid-glass-btn text-[12px] font-semibold transition-all cursor-pointer shrink-0 ${
              activePath === '/about'
                ? 'ring-2 ring-indigo-500/60 text-indigo-600 dark:text-cyan-400 bg-white/80 dark:bg-white/15'
                : 'text-slate-800 dark:text-white hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
            title="About FraudGuard Architecture & Mission"
          >
            <Info className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>About</span>
          </button>
        </div>

        {/* ── Island 2: Floating Unified Navigation & Action Dock (Single Pill) ── */}
        <div className="pointer-events-auto h-[50px] px-1.5 sm:px-2 rounded-full liquid-glass-island flex items-center gap-1 sm:gap-1.5 shrink-0 shadow-lg">
          {simulationMode && (
            <>
              {/* Search Input with Ctrl+K - Liquid Glass Pill (Left Side of Pill) */}
              <div className="relative flex items-center" ref={searchContainerRef}>
                <form onSubmit={submitSearch} className="relative flex items-center">
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={handleChange}
                    onFocus={() => { if (query.trim()) setSearchOpen(true); }}
                    placeholder="Search..."
                    className="w-[85px] sm:w-[100px] xl:w-[130px] h-[36px] pl-7 pr-2 xl:pr-8 text-[11.5px] rounded-full liquid-glass-btn text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 dark:focus:border-cyan-500/50 transition-all duration-200"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
                  <kbd className="hidden xl:inline-block absolute right-2 px-1 py-0.5 rounded text-[9px] font-mono text-slate-400 dark:text-slate-500 bg-white/60 dark:bg-white/10 border border-slate-200/60 dark:border-white/10 pointer-events-none leading-none">
                    ⌘K
                  </kbd>
                </form>

                {/* Live Search Modal/Dropdown */}
                {searchOpen && searchResults && (
                  <div className="fixed inset-x-3 top-[68px] md:absolute md:inset-auto md:left-0 md:top-full mt-2 w-auto md:w-[420px] rounded-3xl liquid-glass-island p-2 shadow-2xl z-50 max-h-[460px] overflow-y-auto pointer-events-auto">
                    {searchResults.transactions.length > 0 && (
                      <div className="p-1">
                        <p className="text-[10.5px] font-bold font-mono uppercase text-slate-400 px-3 mb-1">Transactions</p>
                        {searchResults.transactions.map(tx => (
                          <button
                            key={tx.id}
                            onClick={() => {
                              onSelectTx?.(tx);
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between p-2 rounded-2xl text-left hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold font-mono text-slate-900 dark:text-white truncate">{tx.id}</p>
                              <p className="text-[11px] text-slate-500 truncate">{tx.amount} • {tx.type || 'UPI'}</p>
                            </div>
                            <span className={`text-[9.5px] font-bold px-2.5 py-0.5 rounded-full uppercase ${getRiskBadge(tx.risk)}`}>
                              {tx.risk || 'Normal'}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.cases.length > 0 && (
                      <div className="p-1 border-t border-white/5">
                        <p className="text-[10.5px] font-bold font-mono uppercase text-slate-400 px-3 mb-1">Cases</p>
                        {searchResults.cases.map(c => (
                          <button
                            key={c.id}
                            onClick={() => {
                              onNavigate?.('/cases');
                              setSearchOpen(false);
                            }}
                            className="w-full flex items-center justify-between p-2 rounded-2xl text-left hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold font-mono text-slate-900 dark:text-white truncate">{c.id}</p>
                              <p className="text-[11px] text-slate-500 truncate">{c.summary}</p>
                            </div>
                            <span className={`text-[9.5px] font-bold px-2.5 py-0.5 rounded-full uppercase ${getStatusBadge(c.status)}`}>
                              {c.status}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Glass Divider between Search Bar and Navigation */}
              <div className="hidden md:block w-[1px] h-5 bg-slate-300/70 dark:bg-white/15 mx-0.5" />

              {/* Navigation Tabs */}
              <nav
                ref={navRef}
                className="hidden md:flex h-[36px] items-center gap-0.5 relative shrink-0"
                aria-label="Main Navigation"
              >
                {/* Smooth Sliding Active Pill Indicator */}
                <div
                  className="sliding-nav-pill"
                  style={{
                    transform: `translate3d(${sliderStyle.left}px, 0, 0)`,
                    width: `${sliderStyle.width}px`,
                    opacity: sliderStyle.opacity,
                    transition: isReady
                      ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), width 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease'
                      : 'opacity 150ms ease',
                  }}
                  aria-hidden="true"
                />

                {NAV_LINKS.map(item => {
                  const Icon = item.icon;
                  const isActive = activePath === item.path || (item.path !== '/' && activePath?.startsWith(item.path));
                  const isIconOnly = item.iconOnly || item.id === 'settings';
                  return (
                    <button
                      key={item.id}
                      ref={el => { tabRefs.current[item.id] = el; }}
                      onClick={() => {
                        if (tabRefs.current[item.id]) {
                          const el = tabRefs.current[item.id];
                          setSliderStyle({
                            left: el.offsetLeft,
                            width: el.offsetWidth,
                            opacity: 1,
                          });
                        }
                        onNavigate?.(item.path);
                      }}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative z-10 flex items-center justify-center gap-1.5 h-[36px] ${
                        isIconOnly ? 'w-[36px] px-0' : 'px-2 lg:px-2.5 xl:px-3'
                      } rounded-full text-[11.5px] lg:text-[12px] font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? sliderStyle.opacity === 0
                            ? 'text-white bg-gradient-to-r from-[#6366F1] via-[#3B82F6] to-[#06B6D4] shadow-md'
                            : 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isIconOnly ? 'transition-transform duration-300 hover:rotate-45' : ''}`} />
                      {!isIconOnly && <span>{item.label}</span>}
                    </button>
                  );
                })}
              </nav>

              {/* Glass Divider between Navigation and Action Buttons */}
              <div className="hidden md:block w-[1px] h-5 bg-slate-300/70 dark:bg-white/15 mx-0.5" />

              {/* + Sign Button - Liquid Specular Icon Button */}
              <button
                onClick={onNewCase}
                title="Create New Case"
                aria-label="Create New Case"
                className="flex items-center justify-center w-[36px] h-[36px] rounded-full text-white shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 45%, #06B6D4 100%)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4), inset 0 1.5px 1px rgba(255, 255, 255, 0.45)',
                }}
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>

              {/* Notifications Bell - Liquid Glass Pill */}
              <button
                onClick={onNotify}
                aria-label="Notifications"
                className="relative w-[36px] h-[36px] rounded-full liquid-glass-btn text-slate-700 dark:text-slate-300 flex items-center justify-center transition-all cursor-pointer shrink-0"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                    {unreadAlertCount > 9 ? '9+' : unreadAlertCount}
                  </span>
                )}
              </button>

              {/* Glass Divider after Action Buttons */}
              <div className="hidden md:block w-[1px] h-5 bg-slate-300/70 dark:bg-white/15 mx-0.5" />
            </>
          )}

          {/* Animated Sun & Moon Theme Toggle (Liquid Glass Pill) */}
          <button
            onClick={() => onThemeChange?.(theme === 'dark' ? 'light' : 'dark')}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            className="group relative w-[36px] h-[36px] rounded-full liquid-glass-btn flex items-center justify-center overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shrink-0 shadow-xs"
          >
            {/* Ambient Backlight Glow */}
            <span
              className={`absolute inset-0 rounded-full transition-all duration-500 pointer-events-none ${
                theme === 'dark'
                  ? 'bg-gradient-to-tr from-blue-500/25 via-cyan-500/15 to-sky-500/20 opacity-100'
                  : 'bg-gradient-to-tr from-amber-400/25 via-yellow-400/15 to-orange-400/20 opacity-100'
              }`}
            />

            {/* Sun Icon */}
            <Sun
              className={`w-[17px] h-[17px] text-amber-500 dark:text-amber-400 absolute transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] transform ${
                theme === 'dark'
                  ? 'scale-0 rotate-90 opacity-0 pointer-events-none'
                  : 'scale-100 rotate-0 opacity-100 group-hover:rotate-45'
              }`}
              strokeWidth={2.2}
            />

            {/* Moon Icon */}
            <Moon
              className={`w-[16px] h-[16px] text-indigo-400 dark:text-cyan-300 absolute transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] transform ${
                theme === 'dark'
                  ? 'scale-100 rotate-0 opacity-100 group-hover:-rotate-12'
                  : 'scale-0 -rotate-90 opacity-0 pointer-events-none'
              }`}
              strokeWidth={2.2}
            />
          </button>

          {/* User Profile / Log In Pill */}
          {isLoggedIn ? (
            <div className="relative flex items-center shrink-0" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(p => !p)}
                className="flex items-center gap-1.5 h-[36px] pl-1 pr-2 rounded-full liquid-glass-btn transition-all cursor-pointer"
                title={`${user.name || 'User'} (${user.email || ''})`}
              >
                <div className="w-[26px] h-[26px] rounded-full bg-gradient-to-br from-[#1769FF] to-[#31D6D0] text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                  {user.initials || 'MS'}
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl liquid-glass-island p-2 shadow-2xl z-50">
                  <div className="px-3 py-2 border-b border-slate-200/60 dark:border-white/10 mb-1">
                    <p className="text-[13px] font-bold text-slate-900 dark:text-white">{user.name || 'Mohit'}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email || 'admin@fraudguard.io'}</p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate?.('/settings');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[12.5px] text-slate-700 dark:text-slate-300 hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Settings</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setContactOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[12.5px] text-slate-700 dark:text-slate-300 hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Contact Us</span>
                  </button>
                  <div className="my-1 border-t border-slate-200/60 dark:border-white/10" />
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout?.();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[12.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                onClick={() => setContactOpen(true)}
                className="flex items-center gap-1.5 h-[36px] px-2.5 sm:px-3 rounded-full liquid-glass-btn text-slate-800 dark:text-white text-[11.5px] sm:text-[12px] font-semibold hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all cursor-pointer shrink-0"
                title="Contact the FraudGuard Team"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-500" />
                <span>Contact</span>
              </button>

              <button
                onClick={() => (onNavigate ? onNavigate('/login') : setLoginOpen(true))}
                className="flex items-center gap-1.5 h-[36px] px-2.5 sm:px-3 rounded-full liquid-glass-btn text-slate-800 dark:text-white text-[11.5px] sm:text-[12px] font-semibold hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer shrink-0"
                title="Sign in to FraudGuard"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-500" />
                <span>Login</span>
              </button>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(p => !p)}
            className="lg:hidden w-[36px] h-[36px] rounded-full liquid-glass-btn flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer shrink-0"
            aria-label="Toggle Mobile Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ── Mobile Navigation Floating Drawer ── */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto lg:hidden mt-2.5 p-3 rounded-3xl liquid-glass-island shadow-2xl grid grid-cols-2 gap-2">
          {simulationMode ? (
            <>
              {NAV_LINKS.map(item => {
                const Icon = item.icon;
                const isActive = activePath === item.path || (item.path !== '/' && activePath?.startsWith(item.path));
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate?.(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNewCase?.();
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Case</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleSimulation?.(false);
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Exit Sim</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onToggleSimulation?.(true);
              }}
              className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-full text-[13px] font-bold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 shadow-md cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Launch Demo</span>
            </button>
          )}

          {isLoggedIn ? (
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setContactOpen(true);
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Contact Us</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setContactOpen(true);
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Contact Us</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onNavigate) {
                    onNavigate('/login');
                  } else {
                    setLoginOpen(true);
                  }
                }}
                className="flex items-center gap-2 p-2.5 rounded-full text-[12.5px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contact Us Interactive Modal */}
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />

      {/* Log In Interactive Modal */}
      <LoginModal
        isOpen={loginOpen || activePath === '/login'}
        onClose={() => {
          setLoginOpen(false);
          if (activePath === '/login') {
            onNavigate?.('/');
          }
        }}
        onLoginSuccess={(u) => {
          setLoginOpen(false);
          if (activePath === '/login') {
            onNavigate?.('/');
          }
          onLoginSuccess?.(u);
        }}
      />
    </header>
  );
}

