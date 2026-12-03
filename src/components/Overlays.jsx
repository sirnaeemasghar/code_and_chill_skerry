import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TEAM } from '../data/seed';
import { Icon } from '../lib/icons';
import { Meter, useDrawerEnter, useModalEnter, useMorphIndicator } from '../lib/motion';

export function Tabs({ items, activeKey, onChange }) {
  const wrapRef = useRef(null);
  const lineRef = useRef(null);
  useMorphIndicator(wrapRef, lineRef, '.tabs__tab.is-active', [activeKey, items.length], 'tab');

  return (
    <div className="tabs" ref={wrapRef}>
      {items.map((it) => (
        <button
          key={it.key}
          type="button"
          className={`tabs__tab ${activeKey === it.key ? 'is-active' : ''}`}
          onClick={() => onChange(it.key)}
        >
          <span>{it.label}</span>
          {it.count !== undefined && <span className="tabs__n">{it.count}</span>}
        </button>
      ))}
      <div className="tabs__line" ref={lineRef} />
    </div>
  );
}

export function Segmented({ options, value, onChange, accent = false }) {
  const wrapRef = useRef(null);
  const thumbRef = useRef(null);
  useMorphIndicator(wrapRef, thumbRef, '.seg__btn.is-on', [value, options.length], 'seg');

  return (
    <div className={`seg ${accent ? 'seg--accent' : ''}`} ref={wrapRef}>
      <div className="seg__thumb" ref={thumbRef} />
      {options.map((opt) => {
        const key = typeof opt === 'string' ? opt : opt.value;
        const label = typeof opt === 'string' ? opt : opt.label;
        return (
          <button
            key={key}
            type="button"
            className={`seg__btn ${value === key ? 'is-on' : ''}`}
            onClick={() => onChange(key)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function ProjectDrawer({ projectId }) {
  const { state, navigate, updateProjectStatus, setModal, moveTask } = useApp();
  const backRef = useRef(null);
  const drawerRef = useRef(null);
  useDrawerEnter(backRef, drawerRef);

  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return null;

  const lead = TEAM.find((m) => m.id === project.leadId);
  const crewMembers = TEAM.filter((m) => project.crew.includes(m.id));
  const projTasks = state.tasks.filter((t) => t.projectId === project.id);
  const projEvents = state.events.filter((e) => e.projectId === project.id);
  const overBudget = project.hoursLogged > project.budgetHours;

  return (
    <div className="drawer__back" ref={backRef} onClick={() => navigate('#/projects')}>
      <aside className="drawer" ref={drawerRef} onClick={(e) => e.stopPropagation()} aria-label={project.name}>
        <div className="sheet__grip" />
        <div className="modal__head">
          <div>
            <h2 className="modal__title">{project.name}</h2>
            <p className="card__sub">
              {project.client} · {project.site}
            </p>
          </div>
          <button
            type="button"
            className="iconbtn iconbtn--sm"
            onClick={() => navigate('#/projects')}
            aria-label="Close"
          >
            <Icon name="close" size="sm" />
          </button>
        </div>

        <p style={{ fontSize: '13.5px', color: 'var(--muted)' }}>{project.desc}</p>

        <div className="pdet__stats">
          <div className="pdet__stat">
            <span>Progress</span>
            <strong>{project.progress}%</strong>
          </div>
          <div className="pdet__stat">
            <span>Hours</span>
            <strong>
              {project.hoursLogged} / {project.budgetHours}
            </strong>
          </div>
          <div className="pdet__stat">
            <span>Due</span>
            <strong>{project.due.slice(5)}</strong>
          </div>
        </div>

        <div className="field">
          <label>Budget burn</label>
          <Meter
            value={project.hoursLogged}
            max={project.budgetHours}
            tone={overBudget ? 'bad' : project.status === 'Delivered' ? 'good' : ''}
          />
        </div>

        <div className="field">
          <label>Status</label>
          <Segmented
            options={['Planned', 'In progress', 'In review', 'Delivered', 'On hold']}
            value={project.status}
            onChange={(val) => updateProjectStatus(project.id, val)}
          />
        </div>

        <dl className="pdet__dl">
          <dt>Lead</dt>
          <dd>{lead?.name || 'Inès Barros'}</dd>
          <dt>Started</dt>
          <dd>{project.started}</dd>
          <dt>Due</dt>
          <dd>{project.due}</dd>
          <dt>Crew</dt>
          <dd>
            <div className="avstack">
              {crewMembers.map((m) => (
                <span key={m.id} className="av av--sm" style={{ '--av': m.color }} title={m.name}>
                  {m.initials}
                </span>
              ))}
            </div>
          </dd>
        </dl>

        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label>Tasks ({projTasks.length})</label>
            <button
              type="button"
              className="pop__link"
              onClick={() => setModal({ type: 'newTask', payload: { projectId: project.id } })}
            >
              + Add task
            </button>
          </div>
          <div className="pdet__tasks">
            {projTasks.map((t) => (
              <div key={t.id} className="pdet__task">
                <input
                  type="checkbox"
                  checked={t.lane === 'Done'}
                  onChange={() => moveTask(t.id, t.lane === 'Done' ? 'To do' : 'Done')}
                />
                <span
                  style={{
                    flex: 1,
                    textDecoration: t.lane === 'Done' ? 'line-through' : 'none',
                    opacity: t.lane === 'Done' ? 0.6 : 1,
                  }}
                >
                  {t.title}
                </span>
                <span className="tag">{t.lane}</span>
              </div>
            ))}
          </div>
        </div>

        {projEvents.length > 0 && (
          <div className="field">
            <label>Booked</label>
            <div className="pdet__tasks">
              {projEvents.map((ev) => (
                <div key={ev.id} className="pdet__task">
                  <span className="tag is-info">{ev.kind}</span>
                  <span style={{ flex: 1 }}>{ev.title}</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                    {ev.date.slice(5)} · {ev.start}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="modal__foot" style={{ marginTop: 'auto', paddingTop: '12px' }}>
          <button
            type="button"
            className="btn"
            onClick={() => setModal({ type: 'logTime', payload: { projectId: project.id } })}
          >
            Log time
          </button>
          {project.status !== 'Delivered' && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => updateProjectStatus(project.id, 'Delivered')}
            >
              Mark delivered
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

export function TaskDrawer({ taskId }) {
  const { state, navigate, moveTask, reassignTask, deleteTask, setTrackerTask } = useApp();
  const backRef = useRef(null);
  const drawerRef = useRef(null);
  useDrawerEnter(backRef, drawerRef);

  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const project = state.projects.find((p) => p.id === task.projectId);
  const assignee = TEAM.find((m) => m.id === task.assigneeId);

  return (
    <div className="drawer__back" ref={backRef} onClick={() => navigate('#/tasks/board')}>
      <aside className="drawer" ref={drawerRef} onClick={(e) => e.stopPropagation()} aria-label={task.title}>
        <div className="sheet__grip" />
        <div className="modal__head">
          <div>
            <h2 className="modal__title">{task.title}</h2>
            <p className="card__sub">
              {project?.name} · {task.lane}
            </p>
          </div>
          <button
            type="button"
            className="iconbtn iconbtn--sm"
            onClick={() => navigate('#/tasks/board')}
            aria-label="Close"
          >
            <Icon name="close" size="sm" />
          </button>
        </div>

        <div className="field">
          <label>Lane</label>
          <Segmented
            options={['To do', 'In progress', 'Checking', 'Done']}
            value={task.lane}
            onChange={(val) => moveTask(task.id, val)}
          />
        </div>

        <dl className="pdet__dl">
          <dt>Project</dt>
          <dd>
            <button
              type="button"
              className="pop__link"
              onClick={() => navigate(`#/projects/${task.projectId}`)}
            >
              {project?.name}
            </button>
          </dd>
          <dt>Assignee</dt>
          <dd>{assignee?.name}</dd>
          <dt>Due</dt>
          <dd>{task.due}</dd>
          <dt>Priority</dt>
          <dd>
            <span
              className={`tag ${
                task.priority === 'High' ? 'is-bad' : task.priority === 'Medium' ? 'is-warn' : ''
              }`}
            >
              {task.priority}
            </span>
          </dd>
          <dt>Estimate</dt>
          <dd>{task.estimate} h</dd>
        </dl>

        <div className="field">
          <label>Reassign</label>
          <div className="chips">
            {TEAM.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`chip ${task.assigneeId === m.id ? 'is-on' : ''}`}
                onClick={() => reassignTask(task.id, m.id)}
              >
                {m.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="modal__foot" style={{ marginTop: 'auto', paddingTop: '12px' }}>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              deleteTask(task.id);
              navigate('#/tasks/board');
            }}
          >
            Delete
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTrackerTask(task.id);
              navigate('#/dashboard');
            }}
          >
            Track time
          </button>
          {task.lane !== 'Done' && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => moveTask(task.id, 'Done')}
            >
              Done
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

function AnimatedModalShell({ onClose, children, isFinder = false }) {
  const backRef = useRef(null);
  const panelRef = useRef(null);
  useModalEnter(backRef, panelRef, isFinder ? '.finder__row' : null);
  return (
    <div className="backdrop" ref={backRef} onClick={onClose}>
      {React.cloneElement(children, { ref: panelRef })}
    </div>
  );
}

export function Modals() {
  const { modal, setModal, state, navigate, addProject, addTask, logTime, bookEvent } = useApp();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  // Form states
  const [projForm, setProjForm] = useState({
    name: '',
    client: '',
    site: '',
    leadId: 'ines',
    due: '2026-12-15',
    budgetHours: '120',
  });
  const [taskForm, setTaskForm] = useState({
    title: '',
    projectId: 'saltmarsh',
    assigneeId: 'ines',
    due: '2026-11-12',
    priority: 'Medium',
    estimate: '4',
  });
  const [timeForm, setTimeForm] = useState({ projectId: 'saltmarsh', hours: '1.5' });
  const [eventForm, setEventForm] = useState({
    title: '',
    kind: 'Meeting',
    projectId: 'saltmarsh',
    date: '2026-11-09',
    start: '11:00',
    length: '1 h',
  });

  useEffect(() => {
    if (modal?.type === 'newTask' && modal.payload) {
      setTaskForm((prev) => ({
        ...prev,
        projectId: modal.payload.projectId || prev.projectId,
        assigneeId: modal.payload.assigneeId || prev.assigneeId,
      }));
    }
    if (modal?.type === 'logTime' && modal.payload?.projectId) {
      setTimeForm((prev) => ({ ...prev, projectId: modal.payload.projectId }));
    }
    if (modal?.type === 'finder') {
      setQuery('');
      setCursor(0);
    }
  }, [modal]);

  const finderItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = [
      { label: 'Dashboard', sub: 'Overview & time tracker', hash: '#/dashboard' },
      { label: 'Projects', sub: '18 coastal jobs', hash: '#/projects' },
      { label: 'Tasks · Board', sub: 'Drag between lanes', hash: '#/tasks/board' },
      { label: 'Calendar · Month', sub: 'Meetings & tide windows', hash: '#/calendar/month' },
      { label: 'Analytics · Hours', sub: 'Hours & burn rates', hash: '#/analytics/hours' },
      { label: 'Team · Crew', sub: '8 specialists', hash: '#/team/people' },
      { label: 'Settings', sub: 'Profile & appearance', hash: '#/settings' },
      { label: 'Help', sub: 'Questions & support desk', hash: '#/help' },
    ];
    const projs = state.projects.slice(0, 6).map((p) => ({
      label: p.name,
      sub: `${p.client} · ${p.status}`,
      hash: `#/projects/${p.id}`,
    }));
    const all = [
      ...projs.filter((x) => !q || x.label.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)).slice(0, 4),
      ...pages.filter((x) => !q || x.label.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)),
    ];
    return all;
  }, [query, state.projects]);

  if (!modal) return null;

  if (modal.type === 'finder') {
    return (
      <AnimatedModalShell onClose={() => setModal(null)} isFinder>
        <div className="finder" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search desk">
          <div className="finder__bar">
            <Icon name="search" />
            <input
              autoFocus
              placeholder="Search projects, tasks, people or pages…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setCursor((c) => Math.min(finderItems.length - 1, c + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setCursor((c) => Math.max(0, c - 1));
                } else if (e.key === 'Enter' && finderItems[cursor]) {
                  navigate(finderItems[cursor].hash);
                  setModal(null);
                }
              }}
            />
            <span className="kbd">esc</span>
          </div>
          <div className="finder__list">
            <div className="finder__sec">Live projects & Go to</div>
            {finderItems.map((it, i) => (
              <button
                key={it.hash + i}
                type="button"
                className={`finder__row ${i === cursor ? 'is-on' : ''}`}
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  navigate(it.hash);
                  setModal(null);
                }}
              >
                <span>{it.label}</span>
                <span className="finder__sub">{it.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </AnimatedModalShell>
    );
  }

  if (modal.type === 'shortcuts') {
    const keys = [
      ['⌘ K', 'Search the desk'],
      ['/', 'Search'],
      ['N', 'New task'],
      ['G then D', 'Dashboard'],
      ['G then P', 'Projects'],
      ['G then T', 'Tasks'],
      ['G then C', 'Calendar'],
      ['G then A', 'Analytics'],
      ['G then M', 'Team'],
      ['[', 'Fold the sidebar'],
      ['L', 'Light / dark'],
      ['Esc', 'Close'],
      ['?', 'This list'],
    ];
    return (
      <AnimatedModalShell onClose={() => setModal(null)}>
        <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Keyboard shortcuts">
          <div className="sheet__grip" />
          <div className="modal__head">
            <h2 className="modal__title">Keyboard shortcuts</h2>
            <button type="button" className="iconbtn iconbtn--sm" onClick={() => setModal(null)}>
              <Icon name="close" size="sm" />
            </button>
          </div>
          <div className="klist">
            {keys.map(([k, desc]) => (
              <div key={k} className="krow">
                <span>{desc}</span>
                <span className="kbd">{k}</span>
              </div>
            ))}
          </div>
        </div>
      </AnimatedModalShell>
    );
  }

  if (modal.type === 'newProject') {
    return (
      <AnimatedModalShell onClose={() => setModal(null)}>
        <form
          className="modal"
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            if (!projForm.name.trim()) return;
            addProject(projForm);
            setModal(null);
          }}
        >
          <div className="sheet__grip" />
          <div className="modal__head">
            <h2 className="modal__title">New project</h2>
            <button type="button" className="iconbtn iconbtn--sm" onClick={() => setModal(null)}>
              <Icon name="close" size="sm" />
            </button>
          </div>
          <div className="formgrid">
            <div className="field is-full">
              <label>Project name</label>
              <input
                className="input"
                required
                placeholder="e.g. St Agnes breakwater repair"
                value={projForm.name}
                onChange={(e) => setProjForm({ ...projForm, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Client</label>
              <input
                className="input"
                placeholder="Harbour Trust"
                value={projForm.client}
                onChange={(e) => setProjForm({ ...projForm, client: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Site</label>
              <input
                className="input"
                placeholder="Falmouth"
                value={projForm.site}
                onChange={(e) => setProjForm({ ...projForm, site: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Lead</label>
              <select
                className="input"
                value={projForm.leadId}
                onChange={(e) => setProjForm({ ...projForm, leadId: e.target.value })}
              >
                {TEAM.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Due</label>
              <input
                className="input"
                type="date"
                value={projForm.due}
                onChange={(e) => setProjForm({ ...projForm, due: e.target.value })}
              />
            </div>
            <div className="field is-full">
              <label>Budget (hours)</label>
              <input
                className="input"
                type="number"
                min="10"
                value={projForm.budgetHours}
                onChange={(e) => setProjForm({ ...projForm, budgetHours: e.target.value })}
              />
            </div>
          </div>
          <div className="modal__foot">
            <button type="button" className="btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Create project
            </button>
          </div>
        </form>
      </AnimatedModalShell>
    );
  }

  if (modal.type === 'newTask') {
    const liveProjects = state.projects.filter((p) => p.status !== 'Delivered');
    return (
      <AnimatedModalShell onClose={() => setModal(null)}>
        <form
          className="modal"
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            if (!taskForm.title.trim()) return;
            addTask(taskForm);
            setModal(null);
          }}
        >
          <div className="sheet__grip" />
          <div className="modal__head">
            <h2 className="modal__title">New task</h2>
            <button type="button" className="iconbtn iconbtn--sm" onClick={() => setModal(null)}>
              <Icon name="close" size="sm" />
            </button>
          </div>
          <div className="formgrid">
            <div className="field is-full">
              <label>Task</label>
              <input
                className="input"
                required
                placeholder="What needs doing?"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Project</label>
              <select
                className="input"
                value={taskForm.projectId}
                onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value })}
              >
                {liveProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Assignee</label>
              <select
                className="input"
                value={taskForm.assigneeId}
                onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
              >
                {TEAM.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Due</label>
              <input
                className="input"
                type="date"
                value={taskForm.due}
                onChange={(e) => setTaskForm({ ...taskForm, due: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Priority</label>
              <select
                className="input"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="field is-full">
              <label>Estimate (hours)</label>
              <input
                className="input"
                type="number"
                min="1"
                value={taskForm.estimate}
                onChange={(e) => setTaskForm({ ...taskForm, estimate: e.target.value })}
              />
            </div>
          </div>
          <div className="modal__foot">
            <button type="button" className="btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Add task
            </button>
          </div>
        </form>
      </AnimatedModalShell>
    );
  }

  if (modal.type === 'logTime') {
    const liveProjects = state.projects.filter((p) => p.status !== 'Delivered');
    return (
      <AnimatedModalShell onClose={() => setModal(null)}>
        <form
          className="modal"
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            logTime(timeForm.projectId, timeForm.hours);
            setModal(null);
          }}
        >
          <div className="sheet__grip" />
          <div className="modal__head">
            <h2 className="modal__title">Log time</h2>
            <button type="button" className="iconbtn iconbtn--sm" onClick={() => setModal(null)}>
              <Icon name="close" size="sm" />
            </button>
          </div>
          <div className="formgrid">
            <div className="field is-full">
              <label>Project</label>
              <select
                className="input"
                value={timeForm.projectId}
                onChange={(e) => setTimeForm({ ...timeForm, projectId: e.target.value })}
              >
                {liveProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field is-full">
              <label>Hours</label>
              <input
                className="input"
                type="number"
                step="0.5"
                min="0.5"
                value={timeForm.hours}
                onChange={(e) => setTimeForm({ ...timeForm, hours: e.target.value })}
              />
            </div>
          </div>
          <div className="modal__foot">
            <button type="button" className="btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Log it
            </button>
          </div>
        </form>
      </AnimatedModalShell>
    );
  }

  if (modal.type === 'bookTime') {
    const liveProjects = state.projects.filter((p) => p.status !== 'Delivered');
    return (
      <AnimatedModalShell onClose={() => setModal(null)}>
        <form
          className="modal"
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            if (!eventForm.title.trim()) return;
            bookEvent(eventForm);
            setModal(null);
          }}
        >
          <div className="sheet__grip" />
          <div className="modal__head">
            <h2 className="modal__title">Book time</h2>
            <button type="button" className="iconbtn iconbtn--sm" onClick={() => setModal(null)}>
              <Icon name="close" size="sm" />
            </button>
          </div>
          <div className="formgrid">
            <div className="field is-full">
              <label>Title</label>
              <input
                className="input"
                required
                placeholder="e.g. Berth 3 tide check"
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Kind</label>
              <select
                className="input"
                value={eventForm.kind}
                onChange={(e) => setEventForm({ ...eventForm, kind: e.target.value })}
              >
                <option>Meeting</option>
                <option>Site visit</option>
                <option>Deadline</option>
                <option>Review</option>
              </select>
            </div>
            <div className="field">
              <label>Project</label>
              <select
                className="input"
                value={eventForm.projectId}
                onChange={(e) => setEventForm({ ...eventForm, projectId: e.target.value })}
              >
                {liveProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input
                className="input"
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Start</label>
              <input
                className="input"
                type="time"
                value={eventForm.start}
                onChange={(e) => setEventForm({ ...eventForm, start: e.target.value })}
              />
            </div>
            <div className="field is-full">
              <label>Length</label>
              <select
                className="input"
                value={eventForm.length}
                onChange={(e) => setEventForm({ ...eventForm, length: e.target.value })}
              >
                <option>15 min</option>
                <option>30 min</option>
                <option>45 min</option>
                <option>1 h</option>
                <option>2 h</option>
                <option>4 h</option>
              </select>
            </div>
          </div>
          <div className="modal__foot">
            <button type="button" className="btn" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Book it
            </button>
          </div>
        </form>
      </AnimatedModalShell>
    );
  }

  return null;
}
