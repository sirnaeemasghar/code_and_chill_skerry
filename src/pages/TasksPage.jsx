import React, { useMemo, useState } from 'react';
import { Segmented, Tabs } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { TEAM } from '../data/seed';
import { Icon } from '../lib/icons';
import { SplitHeading, useViewEnter } from '../lib/motion';

const LANES = ['To do', 'In progress', 'Checking', 'Done'];

export default function TasksPage() {
  const { state, route, navigate, setModal, moveTask, exportTasksCsv } = useApp();
  const activeTab = route.sub === 'list' ? 'list' : route.sub === 'mine' ? 'mine' : 'board';
  const viewRef = useViewEnter([activeTab]);

  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [listMode, setListMode] = useState('Open');
  const [dragId, setDragId] = useState(null);
  const [overLane, setOverLane] = useState(null);
  const [menuTaskId, setMenuTaskId] = useState(null);

  const openCount = state.tasks.filter((t) => t.lane !== 'Done').length;
  const mineTasks = state.tasks.filter((t) => t.assigneeId === 'ines' && t.lane !== 'Done');
  const mineDone = state.tasks.filter((t) => t.assigneeId === 'ines' && t.lane === 'Done').length;

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (assigneeFilter !== 'all' && t.assigneeId !== assigneeFilter) return false;
      if (q) {
        const proj = state.projects.find((p) => p.id === t.projectId);
        const match =
          t.title.toLowerCase().includes(q) || (proj?.name || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [state.tasks, state.projects, search, assigneeFilter]);

  const priorityTone = (p) => (p === 'High' ? 'is-bad' : p === 'Medium' ? 'is-warn' : '');

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Tasks" className="head__title" />
          <p className="head__sub">
            {openCount} open across 12 projects · 1 late · 2 due today
          </p>
        </div>
        <div className="head__actions">
          <button type="button" className="btn" onClick={exportTasksCsv}>
            <Icon name="download" size="sm" />
            <span>Export</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setModal({ type: 'newTask' })}
          >
            <Icon name="plus" size="sm" />
            <span>New task</span>
          </button>
        </div>
      </div>

      <Tabs
        items={[
          { key: 'board', label: 'Board', count: openCount },
          { key: 'list', label: 'List' },
          { key: 'mine', label: 'Assigned to me', count: mineTasks.length },
        ]}
        activeKey={activeTab}
        onChange={(k) => navigate(`#/tasks/${k}`)}
      />

      {activeTab === 'board' && (
        <>
          <div className="ptools">
            <div className="chips">
              <button
                type="button"
                className={`chip ${assigneeFilter === 'all' ? 'is-on' : ''}`}
                onClick={() => setAssigneeFilter('all')}
              >
                Everyone
              </button>
              {TEAM.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`chip ${assigneeFilter === m.id ? 'is-on' : ''}`}
                  onClick={() => setAssigneeFilter(m.id)}
                >
                  {m.name.split(' ')[0]}
                </button>
              ))}
            </div>
            <div className="searchin">
              <Icon name="search" size="sm" />
              <input
                className="input"
                placeholder="Search tasks or projects"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="board__cols">
            {LANES.map((lane) => {
              const items = filteredTasks.filter((t) => t.lane === lane);
              const hours = items.reduce((s, t) => s + (t.estimate || 0), 0);
              return (
                <div
                  key={lane}
                  className={`lane ${overLane === lane ? 'is-over' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOverLane(lane);
                  }}
                  onDragLeave={() => setOverLane(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragId) moveTask(dragId, lane);
                    setDragId(null);
                    setOverLane(null);
                  }}
                >
                  <div className="lane__head">
                    <div className="lane__title">
                      <span>{lane}</span>
                      <span className="tabs__n">{items.length}</span>
                    </div>
                    <span className="lane__meta">{hours} h</span>
                  </div>

                  {items.map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    const person = TEAM.find((m) => m.id === t.assigneeId);
                    return (
                      <div
                        key={t.id}
                        draggable
                        className={`tcard ${dragId === t.id ? 'tcard--ghost' : ''}`}
                        onDragStart={() => setDragId(t.id)}
                        onDragEnd={() => {
                          setDragId(null);
                          setOverLane(null);
                        }}
                        onClick={() => navigate(`#/tasks/board/${t.id}`)}
                      >
                        <div className="tcard__top">
                          <div className="tcard__proj">
                            <span
                              className="plist2__dot"
                              style={{ background: proj?.color || 'var(--accent)' }}
                            />
                            <span>{proj?.name}</span>
                          </div>
                          <button
                            type="button"
                            className="iconbtn iconbtn--sm"
                            style={{ width: 26, height: 26 }}
                            aria-label="Move task"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuTaskId((cur) => (cur === t.id ? null : t.id));
                            }}
                          >
                            <Icon name="dots" size="sm" />
                          </button>
                        </div>

                        {menuTaskId === t.id && (
                          <div className="tcard__menu" onClick={(e) => e.stopPropagation()}>
                            {LANES.filter((l) => l !== t.lane).map((l) => (
                              <button
                                key={l}
                                type="button"
                                onClick={() => {
                                  moveTask(t.id, l);
                                  setMenuTaskId(null);
                                }}
                              >
                                Move to {l}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="tcard__title">{t.title}</div>

                        <div className="tcard__foot">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className={`tag ${priorityTone(t.priority)}`}>{t.priority}</span>
                            <span style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                              {t.due.slice(5)}
                            </span>
                          </div>
                          {person && (
                            <span
                              className="av av--sm"
                              style={{ '--av': person.color }}
                              title={person.name}
                            >
                              {person.initials}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </>
      )}

      {activeTab === 'list' && (
        <>
          <div className="ptools">
            <Segmented options={['Open', 'All']} value={listMode} onChange={setListMode} />
          </div>
          <div className="ptable-wrap">
            <table className="ptable">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assignee</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {state.tasks
                  .filter((t) => listMode === 'All' || t.lane !== 'Done')
                  .map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    const person = TEAM.find((m) => m.id === t.assigneeId);
                    return (
                      <tr key={t.id} onClick={() => navigate(`#/tasks/board/${t.id}`)}>
                        <td>
                          <strong>{t.title}</strong>
                        </td>
                        <td>{proj?.name}</td>
                        <td>{person?.name}</td>
                        <td>
                          <span className={`tag ${priorityTone(t.priority)}`}>{t.priority}</span>
                        </td>
                        <td>
                          <span className="tag">{t.lane}</span>
                        </td>
                        <td>{t.due}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'mine' && (
        <>
          <div className="mine">
            <section className="card">
              <div className="card__head">
                <h2 className="card__title">
                  Today ({mineTasks.filter((t) => t.due <= '2026-11-09').length})
                </h2>
              </div>
              <div className="pdet__tasks">
                {mineTasks
                  .filter((t) => t.due <= '2026-11-09')
                  .map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    return (
                      <div
                        key={t.id}
                        className="pdet__task"
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`#/tasks/board/${t.id}`)}
                      >
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={(e) => {
                            e.stopPropagation();
                            moveTask(t.id, 'Done');
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <strong>{t.title}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                            {proj?.name} · {t.estimate} h
                          </div>
                        </div>
                        <span className={`tag ${priorityTone(t.priority)}`}>{t.priority}</span>
                      </div>
                    );
                  })}
              </div>
            </section>

            <section className="card">
              <div className="card__head">
                <h2 className="card__title">
                  Later ({mineTasks.filter((t) => t.due > '2026-11-09').length})
                </h2>
              </div>
              <div className="pdet__tasks">
                {mineTasks
                  .filter((t) => t.due > '2026-11-09')
                  .map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    return (
                      <div
                        key={t.id}
                        className="pdet__task"
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`#/tasks/board/${t.id}`)}
                      >
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={(e) => {
                            e.stopPropagation();
                            moveTask(t.id, 'Done');
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <strong>{t.title}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                            {proj?.name} · Due {t.due.slice(5)}
                          </div>
                        </div>
                        <span className={`tag ${priorityTone(t.priority)}`}>{t.priority}</span>
                      </div>
                    );
                  })}
              </div>
            </section>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
            {mineDone} of your tasks are done this quarter.
          </p>
        </>
      )}
    </div>
  );
}
