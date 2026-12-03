import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark, Icon } from '../lib/icons';
import { gsap, prefersReducedMotion, useMorphIndicator, usePopoverEnter, useToastEnter, useWaveMotion } from '../lib/motion';

export function Sidebar() {
  const { state, route, navigate, toggleRail, showToast, signOut } = useApp();
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const markRef = useRef(null);
  const wavesRef = useRef(null);

  useWaveMotion(wavesRef);
  useMorphIndicator(navRef, pillRef, '.side__item.is-active', [route.page, state.rail], 'sidebar');

  // Animate vertical left accent mark
  useEffect(() => {
    const nav = navRef.current;
    const mark = markRef.current;
    if (!nav || !mark) return;
    const raf = requestAnimationFrame(() => {
      const active = nav.querySelector('.side__item.is-active');
      if (!active) {
        mark.style.opacity = '0';
        return;
      }
      const nRect = nav.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      const y = aRect.top - nRect.top + (aRect.height - 28) / 2;
      if (prefersReducedMotion()) {
        mark.style.opacity = '1';
        mark.style.transform = `translateY(${y}px)`;
      } else {
        gsap.to(mark, { opacity: 1, y, duration: 0.84, ease: 'expo.out' });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [route.page, state.rail]);

  const runningCount = state.projects.filter(
    (p) => p.status === 'In progress' || p.status === 'In review'
  ).length;
  const dueSoonCount = 3;

  const menuItems = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', hash: '#/dashboard' },
    { key: 'projects', label: 'Projects', icon: 'projects', hash: '#/projects', count: runningCount },
    { key: 'tasks', label: 'Tasks', icon: 'tasks', hash: '#/tasks/board', count: dueSoonCount },
    { key: 'calendar', label: 'Calendar', icon: 'calendar', hash: '#/calendar/month' },
    { key: 'analytics', label: 'Analytics', icon: 'analytics', hash: '#/analytics/hours' },
    { key: 'team', label: 'Team', icon: 'team', hash: '#/team/people' },
  ];

  const generalItems = [
    { key: 'settings', label: 'Settings', icon: 'settings', hash: '#/settings' },
    { key: 'help', label: 'Help', icon: 'help', hash: '#/help' },
  ];

  return (
    <aside className="side" aria-label="Sidebar">
      <div className="side__top">
        <a
          href="#/dashboard"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/dashboard');
          }}
        >
          <span className="mark">
            <BrandMark />
          </span>
          <span className="brand__text">skerry</span>
        </a>
        <button
          type="button"
          className="side__fold"
          onClick={toggleRail}
          aria-label="Collapse sidebar"
          aria-keyshortcuts="["
          title="Collapse  ["
        >
          <Icon name="panel" size="sm" />
        </button>
      </div>

      <div className="side__scroll">
        <nav className="side__navwrap" ref={navRef} aria-label="Primary">
          <div className="side__pill" ref={pillRef} />
          <div className="side__mark" ref={markRef} />

          <div className="side__sec">
            <div className="side__group">Menu</div>
            {menuItems.map((it) => (
              <a
                key={it.key}
                href={it.hash}
                className={`side__item ${route.page === it.key ? 'is-active' : ''}`}
                title={state.rail ? it.label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(it.hash);
                }}
              >
                <Icon name={it.icon} />
                <span className="side__label">{it.label}</span>
                {it.count !== undefined && <span className="side__count">{it.count}</span>}
              </a>
            ))}
          </div>

          <div className="side__sec">
            <div className="side__group">General</div>
            {generalItems.map((it) => (
              <a
                key={it.key}
                href={it.hash}
                className={`side__item ${route.page === it.key ? 'is-active' : ''}`}
                title={state.rail ? it.label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(it.hash);
                }}
              >
                <Icon name={it.icon} />
                <span className="side__label">{it.label}</span>
              </a>
            ))}
            <button
              type="button"
              className="side__item"
              title={state.rail ? 'Logout' : undefined}
              onClick={signOut}
            >
              <Icon name="logout" />
              <span className="side__label">Logout</span>
            </button>
          </div>
        </nav>
      </div>

      <div className="promo">
        <svg className="promo__waves" ref={wavesRef} viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0,55 C100,20 200,90 300,55 C400,20 500,90 600,55 C700,20 750,70 800,55 L800,120 L0,120 Z"
            fill="rgba(185,248,255,0.28)"
          />
          <path
            d="M0,72 C120,40 220,100 340,72 C460,40 560,100 680,72 C740,58 770,82 800,72 L800,120 L0,120 Z"
            fill="rgba(255,255,255,0.22)"
          />
          <path
            d="M0,88 C100,68 200,108 300,88 C400,68 500,108 600,88 C700,68 750,98 800,88 L800,120 L0,120 Z"
            fill="rgba(255,255,255,0.18)"
          />
        </svg>
        <div className="promo__badge">
          <Icon name="smartphone" size="sm" />
        </div>
        <div className="promo__title">Download our Mobile App</div>
        <div className="promo__sub">Log hours from the quay, offline</div>
        <button
          type="button"
          className="promo__btn"
          onClick={() => showToast('Download link sent to your phone (demo).')}
        >
          Download
        </button>
      </div>
    </aside>
  );
}

export function Topbar() {
  const {
    state,
    route,
    navigate,
    effectiveTheme,
    setThemeMode,
    toggleTheme,
    setModal,
    showToast,
    markAllNoticesRead,
    signOut,
  } = useApp();

  const [pop, setPop] = useState(null); // 'alerts' | 'account' | null
  const toolsRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) {
        setPop(null);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setPop(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const unreadCount = state.notices.filter((n) => !n.read).length;
  const pageTitle = route.page.charAt(0).toUpperCase() + route.page.slice(1);

  return (
    <header className="top">
      <div className="top__left">
        <a
          href="#/dashboard"
          className="mark top__mark"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/dashboard');
          }}
        >
          <BrandMark size={18} />
        </a>
        <span className="top__title">{pageTitle}</span>
        <button
          type="button"
          className="searchbtn"
          onClick={() => setModal({ type: 'finder' })}
        >
          <Icon name="search" size="sm" />
          <span>Search task</span>
          <span className="kbd">⌘ K</span>
        </button>
      </div>

      <div className="top__tools" ref={toolsRef}>
        <button
          type="button"
          className="iconbtn top__search"
          aria-label="Search"
          onClick={() => setModal({ type: 'finder' })}
        >
          <Icon name="search" size="sm" />
        </button>

        <button
          type="button"
          className="iconbtn tools__theme"
          aria-label={effectiveTheme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          title={effectiveTheme === 'dark' ? 'Light  L' : 'Dark  L'}
          onClick={(e) => {
            const ico = e.currentTarget.querySelector('.ico');
            if (ico && !prefersReducedMotion()) {
              gsap.fromTo(ico, { rotate: -40, scale: 0.65 }, { rotate: 0, scale: 1, duration: 0.84, ease: 'back.out(1.8)' });
            }
            toggleTheme(e);
          }}
        >
          <Icon name={effectiveTheme === 'dark' ? 'sun' : 'moon'} size="sm" />
        </button>

        <button
          type="button"
          className="iconbtn top__mail"
          aria-label="Messages"
          onClick={(e) => {
            const ico = e.currentTarget.querySelector('.ico');
            if (ico && !prefersReducedMotion()) {
              gsap.fromTo(ico, { scale: 0.8, y: 2 }, { scale: 1, y: 0, duration: 0.72, ease: 'back.out(2)' });
            }
            showToast('No new messages.');
          }}
        >
          <Icon name="mail" size="sm" />
        </button>

        <button
          type="button"
          className="iconbtn"
          aria-label={`Alerts, ${unreadCount} unread`}
          onClick={(e) => {
            const ico = e.currentTarget.querySelector('.ico');
            if (ico && !prefersReducedMotion()) {
              gsap.fromTo(ico, { rotate: -14 }, { rotate: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.4)' });
            }
            setPop((p) => (p === 'alerts' ? null : 'alerts'));
          }}
        >
          <Icon name="bell" size="sm" />
          {unreadCount > 0 && <span className="dot" />}
        </button>

        <button
          type="button"
          className="who"
          aria-haspopup="menu"
          aria-expanded={pop === 'account'}
          onClick={() => setPop((p) => (p === 'account' ? null : 'account'))}
        >
          <span className="av" style={{ '--av': '#cfe6e8' }}>
            IB
          </span>
          <span className="who__text">
            <span className="who__name">{state.profile.name}</span>
            <span className="who__email">{state.profile.email}</span>
          </span>
        </button>

        {pop === 'alerts' && (
          <AlertsPopover
            notices={state.notices}
            onMarkAll={markAllNoticesRead}
            onSelect={(r) => {
              navigate(r);
              setPop(null);
            }}
          />
        )}

        {pop === 'account' && (
          <AccountPopover
            profile={state.profile}
            themeMode={state.themeMode}
            onTheme={setThemeMode}
            onNavigate={(r) => {
              navigate(r);
              setPop(null);
            }}
            onShortcuts={() => {
              setModal({ type: 'shortcuts' });
              setPop(null);
            }}
            onSignOut={() => {
              setPop(null);
              signOut();
            }}
          />
        )}
      </div>
    </header>
  );
}

function AlertsPopover({ notices, onMarkAll, onSelect }) {
  const ref = useRef(null);
  usePopoverEnter(ref, '.notice');
  return (
    <div className="pop notices" ref={ref} role="dialog" aria-label="Alerts">
      <div className="pop__head">
        <span className="pop__title">Alerts</span>
        <button type="button" className="pop__link" onClick={onMarkAll}>
          Mark all read
        </button>
      </div>
      <div className="notices__list">
        {notices.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`notice ${n.read ? 'is-read' : ''}`}
            onClick={() => onSelect(n.route)}
          >
            <span className="notice__dot" />
            <span>
              <span className="notice__title" style={{ display: 'block' }}>
                {n.title}
              </span>
              <span className="notice__sub">{n.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AccountPopover({ profile, themeMode, onTheme, onNavigate, onShortcuts, onSignOut }) {
  const ref = useRef(null);
  usePopoverEnter(ref, '.menu__item');
  return (
    <div className="pop pop--menu" ref={ref} role="menu">
      <div className="menu__head">
        <div className="menu__name">{profile.name}</div>
        <div className="menu__role">{profile.role}</div>
      </div>
      <button type="button" className="menu__item" onClick={(e) => onTheme('light', e)}>
        <span>Light</span>
        {themeMode === 'light' && <Icon name="check" size="sm" />}
      </button>
      <button type="button" className="menu__item" onClick={(e) => onTheme('dark', e)}>
        <span>Dark</span>
        {themeMode === 'dark' && <Icon name="check" size="sm" />}
      </button>
      <button type="button" className="menu__item" onClick={(e) => onTheme('system', e)}>
        <span>Match system</span>
        {themeMode === 'system' && <Icon name="check" size="sm" />}
      </button>
      <div className="menu__sep" />
      <button type="button" className="menu__item" onClick={() => onNavigate('#/settings')}>
        <span>Profile</span>
      </button>
      <button type="button" className="menu__item" onClick={() => onNavigate('#/help')}>
        <span>Help</span>
      </button>
      <button type="button" className="menu__item" onClick={onShortcuts}>
        <span>Keyboard shortcuts</span>
        <span className="kbd">?</span>
      </button>
      <div className="menu__sep" />
      <button type="button" className="menu__item is-danger" onClick={onSignOut}>
        <span>Log out</span>
      </button>
    </div>
  );
}

export function MobileTabbar() {
  const { route, navigate } = useApp();
  const tabs = [
    { key: 'dashboard', label: 'Home', icon: 'dashboard', hash: '#/dashboard' },
    { key: 'projects', label: 'Projects', icon: 'projects', hash: '#/projects' },
    { key: 'tasks', label: 'Tasks', icon: 'tasks', hash: '#/tasks/board' },
    { key: 'calendar', label: 'Calendar', icon: 'calendar', hash: '#/calendar/month' },
    { key: 'team', label: 'Team', icon: 'team', hash: '#/team/people' },
  ];

  return (
    <nav className="tabbar" aria-label="Mobile navigation">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`tabbar__item ${route.page === t.key ? 'is-active' : ''}`}
          onClick={() => navigate(t.hash)}
        >
          <Icon name={t.icon} size="sm" />
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

function ToastItem({ toast, onDismiss }) {
  const ref = useRef(null);
  useToastEnter(ref);
  return (
    <div ref={ref} className="toast">
      <span>{toast.message}</span>
      {toast.undoFn && (
        <button
          type="button"
          className="toast__undo"
          onClick={() => {
            toast.undoFn();
            onDismiss(toast.id);
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
      ))}
    </div>
  );
}

export function SignInScreen() {
  const { signIn } = useApp();
  const [email, setEmail] = useState('ines@tidewater.works');
  const [password, setPassword] = useState('');

  return (
    <div className="signin">
      <form
        className="signin__card"
        onSubmit={(e) => {
          e.preventDefault();
          signIn(password);
        }}
      >
        <div className="mark mark--lg">
          <BrandMark size={26} />
        </div>
        <div>
          <h1 className="signin__title">Sign in to Skerry</h1>
          <p className="signin__sub">
            Tidewater Coastal Works · In this demo the password is <strong>tidewater</strong>.
          </p>
        </div>
        <div className="field">
          <label>Email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Password</label>
          <input
            className="input"
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn--primary btn--block">
          Sign in
        </button>
        <div className="signin__foot">Monday, November 9</div>
      </form>
    </div>
  );
}
