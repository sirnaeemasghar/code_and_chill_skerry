import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_STATE, STORAGE_KEY, TEAM } from '../data/seed';
import { applyThemeWithTransition } from '../lib/motion';

const AppContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

export function parseHash(hashStr) {
  const clean = (hashStr || '#/dashboard').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  const page = parts[0] || 'dashboard';
  const sub = parts[1] || '';
  const detail = parts[2] || '';
  return { page, sub, detail, raw: `#/${parts.join('/') || 'dashboard'}` };
}

function getRouteTitle({ page, sub }) {
  switch (page) {
    case 'dashboard':
      return 'Dashboard — Skerry';
    case 'projects':
      return 'Projects — Skerry';
    case 'tasks':
      if (sub === 'list') return 'List · Tasks — Skerry';
      if (sub === 'mine') return 'Assigned to me · Tasks — Skerry';
      return 'Board · Tasks — Skerry';
    case 'calendar':
      if (sub === 'agenda') return 'Agenda · Calendar — Skerry';
      return 'Month · Calendar — Skerry';
    case 'analytics':
      if (sub === 'projects') return 'Projects · Analytics — Skerry';
      if (sub === 'people') return 'People · Analytics — Skerry';
      return 'Hours · Analytics — Skerry';
    case 'team':
      return 'Team — Skerry';
    case 'settings':
      if (sub === 'notifications') return 'Notifications · Settings — Skerry';
      if (sub === 'appearance') return 'Appearance · Settings — Skerry';
      if (sub === 'data') return 'Data · Settings — Skerry';
      return 'Settings — Skerry';
    case 'help':
      return 'Help — Skerry';
    default:
      return 'Dashboard — Skerry';
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  const [modal, setModal] = useState(null); // { type, payload }
  const [toasts, setToasts] = useState([]);
  const gPendingRef = useRef(false);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Hash navigation listener
  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }
    const onHash = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Update document title
  useEffect(() => {
    document.title = state.signedIn ? getRouteTitle(route) : 'Sign in — Skerry';
  }, [route, state.signedIn]);

  // Apply rail class to html
  useEffect(() => {
    document.documentElement.classList.toggle('is-rail', Boolean(state.rail));
  }, [state.rail]);

  // Apply theme mode
  const effectiveTheme = useMemo(() => {
    if (state.themeMode === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return state.themeMode;
  }, [state.themeMode]);

  useEffect(() => {
    if (effectiveTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [effectiveTheme]);

  // Toast helper
  const showToast = useCallback((message, undoFn = null) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, undoFn }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Navigation helper
  const navigate = useCallback((hash) => {
    const target = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash === target) {
      setRoute(parseHash(target));
    } else {
      window.location.hash = target;
    }
  }, []);

  // Theme setter with circular View Transition
  const setThemeMode = useCallback((mode, originEvent) => {
    const resolved =
      mode === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : mode;
    applyThemeWithTransition(resolved, originEvent);
    setState((prev) => ({ ...prev, themeMode: mode }));
  }, []);

  const toggleTheme = useCallback(
    (originEvent) => {
      const next = effectiveTheme === 'dark' ? 'light' : 'dark';
      setThemeMode(next, originEvent);
    },
    [effectiveTheme, setThemeMode]
  );

  const toggleRail = useCallback(() => {
    setState((prev) => ({ ...prev, rail: !prev.rail }));
  }, []);

  // Time Tracker ticker
  useEffect(() => {
    if (!state.tracker.running) return;
    const id = setInterval(() => {
      setState((prev) => ({
        ...prev,
        tracker: { ...prev.tracker, seconds: prev.tracker.seconds + 1 },
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [state.tracker.running]);

  const toggleTracker = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tracker: { ...prev.tracker, running: !prev.tracker.running },
    }));
  }, []);

  const stopTracker = useCallback(() => {
    setState((prev) => {
      const hrs = +(prev.tracker.seconds / 3600).toFixed(2);
      const task = prev.tasks.find((t) => t.id === prev.tracker.taskId);
      const projects = task
        ? prev.projects.map((p) =>
            p.id === task.projectId ? { ...p, hoursLogged: +(p.hoursLogged + hrs).toFixed(1) } : p
          )
        : prev.projects;
      return {
        ...prev,
        projects,
        tracker: { ...prev.tracker, seconds: 0, running: false },
      };
    });
    showToast('Logged tracked time to project.');
  }, [showToast]);

  const setTrackerTask = useCallback(
    (taskId) => {
      setState((prev) => ({
        ...prev,
        tracker: { ...prev.tracker, taskId, running: true },
      }));
      const task = state.tasks.find((t) => t.id === taskId);
      if (task) showToast(`Clock switched to “${task.title}”.`);
    },
    [state.tasks, showToast]
  );

  // Mutations
  const addProject = useCallback(
    (proj) => {
      const id = proj.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) + '-' + Date.now().toString(36).slice(-3);
      const newProj = {
        id,
        name: proj.name.trim(),
        client: proj.client.trim() || 'Tidewater Coastal Works',
        site: proj.site.trim() || 'Falmouth',
        leadId: proj.leadId || 'ines',
        status: 'In progress',
        progress: 0,
        hoursLogged: 0,
        budgetHours: Number(proj.budgetHours) || 120,
        started: '2026-11-09',
        due: proj.due || '2026-12-15',
        color: '#396679',
        crew: [proj.leadId || 'ines'],
        desc: 'New coastal engineering commission.',
      };
      setState((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
      showToast(`Created project “${newProj.name}”.`);
    },
    [showToast]
  );

  const updateProjectStatus = useCallback(
    (projectId, status) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? { ...p, status, progress: status === 'Delivered' ? 100 : p.progress }
            : p
        ),
      }));
      showToast(`Project marked ${status}.`);
    },
    [showToast]
  );

  const addTask = useCallback(
    (task) => {
      const newTask = {
        id: 't' + Date.now().toString(36).slice(-4),
        title: task.title.trim(),
        projectId: task.projectId || 'saltmarsh',
        assigneeId: task.assigneeId || 'ines',
        lane: 'To do',
        due: task.due || '2026-11-12',
        priority: task.priority || 'Medium',
        estimate: Number(task.estimate) || 4,
      };
      setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
      showToast(`Added task “${newTask.title}”.`);
    },
    [showToast]
  );

  const moveTask = useCallback(
    (taskId, nextLane) => {
      let prevLane = null;
      let taskTitle = '';
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id === taskId) {
            prevLane = t.lane;
            taskTitle = t.title;
            return { ...t, lane: nextLane };
          }
          return t;
        }),
      }));
      if (prevLane && prevLane !== nextLane) {
        showToast(`Moved “${taskTitle}” to ${nextLane}.`, () => {
          setState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, lane: prevLane } : t)),
          }));
        });
      }
    },
    [showToast]
  );

  const reassignTask = useCallback((taskId, assigneeId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, assigneeId } : t)),
    }));
  }, []);

  const deleteTask = useCallback(
    (taskId) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      showToast('Task deleted.');
    },
    [showToast]
  );

  const logTime = useCallback(
    (projectId, hours) => {
      const h = Number(hours) || 0;
      if (h <= 0) return;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, hoursLogged: +(p.hoursLogged + h).toFixed(1) } : p
        ),
      }));
      const proj = state.projects.find((p) => p.id === projectId);
      showToast(`Logged ${h} h to ${proj ? proj.name : 'project'}.`);
    },
    [state.projects, showToast]
  );

  const bookEvent = useCallback(
    (ev) => {
      const newEv = {
        id: 'e' + Date.now().toString(36).slice(-4),
        date: ev.date || '2026-11-09',
        start: ev.start || '11:00',
        length: ev.length || '1 h',
        title: ev.title.trim(),
        kind: ev.kind || 'Meeting',
        projectId: ev.projectId || 'saltmarsh',
        location: 'Falmouth office',
        attendees: ['ines'],
      };
      setState((prev) => ({ ...prev, events: [...prev.events, newEv] }));
      showToast(`Booked “${newEv.title}”.`);
    },
    [showToast]
  );

  const markAllNoticesRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const exportTasksCsv = useCallback(() => {
    const rows = [
      ['ID', 'Title', 'Project', 'Assignee', 'Lane', 'Priority', 'Due', 'Estimate (h)'],
      ...state.tasks.map((t) => {
        const proj = state.projects.find((p) => p.id === t.projectId)?.name || t.projectId;
        const person = TEAM.find((m) => m.id === t.assigneeId)?.name || t.assigneeId;
        return [t.id, `"${t.title.replace(/"/g, '""')}"`, `"${proj}"`, `"${person}"`, t.lane, t.priority, t.due, t.estimate];
      }),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skerry-tasks.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${state.tasks.length} tasks as CSV.`);
  }, [state.tasks, state.projects, showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    showToast('Demo data restored.');
  }, [showToast]);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, signedIn: false }));
  }, []);

  const signIn = useCallback(
    (password) => {
      if ((password || '').trim().toLowerCase() === 'tidewater') {
        setState((prev) => ({ ...prev, signedIn: true }));
        return true;
      }
      showToast('In this demo the password is tidewater.');
      return false;
    },
    [showToast]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!state.signedIn) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setModal((m) => (m?.type === 'finder' ? null : { type: 'finder' }));
        return;
      }

      if (e.key === 'Escape') {
        setModal(null);
        return;
      }

      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        setModal({ type: 'finder' });
      } else if (e.key === '?') {
        e.preventDefault();
        setModal({ type: 'shortcuts' });
      } else if (e.key === '[') {
        e.preventDefault();
        toggleRail();
      } else if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        toggleTheme();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setModal({ type: 'newTask' });
      } else if (e.key.toLowerCase() === 'g') {
        gPendingRef.current = true;
        setTimeout(() => {
          gPendingRef.current = false;
        }, 900);
      } else if (gPendingRef.current) {
        gPendingRef.current = false;
        const k = e.key.toLowerCase();
        if (k === 'd') navigate('#/dashboard');
        else if (k === 'p') navigate('#/projects');
        else if (k === 't') navigate('#/tasks');
        else if (k === 'c') navigate('#/calendar');
        else if (k === 'a') navigate('#/analytics');
        else if (k === 'm') navigate('#/team');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.signedIn, navigate, toggleRail, toggleTheme]);

  const value = {
    state,
    setState,
    route,
    navigate,
    effectiveTheme,
    setThemeMode,
    toggleTheme,
    toggleRail,
    modal,
    setModal,
    toasts,
    showToast,
    dismissToast,
    toggleTracker,
    stopTracker,
    setTrackerTask,
    addProject,
    updateProjectStatus,
    addTask,
    moveTask,
    reassignTask,
    deleteTask,
    logTime,
    bookEvent,
    markAllNoticesRead,
    exportTasksCsv,
    resetDemoData,
    signOut,
    signIn,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
