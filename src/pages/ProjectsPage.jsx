import React, { useMemo, useState } from 'react';
import { Segmented } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { TEAM } from '../data/seed';
import { Icon } from '../lib/icons';
import { Meter, SplitHeading, useViewEnter } from '../lib/motion';

function statusTone(status) {
  if (status === 'Delivered') return 'is-good';
  if (status === 'In review') return 'is-info';
  if (status === 'In progress') return 'is-accent';
  if (status === 'On hold') return 'is-warn';
  return '';
}

export default function ProjectsPage() {
  const { state, navigate, setModal } = useApp();
  const viewRef = useViewEnter([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('Cards');

  const counts = useMemo(() => {
    const all = state.projects.length;
    const motion = state.projects.filter(
      (p) => p.status === 'In progress' || p.status === 'In review'
    ).length;
    const waiting = state.projects.filter(
      (p) => p.status === 'Planned' || p.status === 'On hold'
    ).length;
    const delivered = state.projects.filter((p) => p.status === 'Delivered').length;
    return { all, motion, waiting, delivered };
  }, [state.projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (filter === 'In motion' && p.status !== 'In progress' && p.status !== 'In review') return false;
      if (filter === 'Waiting' && p.status !== 'Planned' && p.status !== 'On hold') return false;
      if (filter === 'Delivered' && p.status !== 'Delivered') return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.client.toLowerCase().includes(q) &&
        !p.site.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.projects, filter, search]);

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Projects" className="head__title" />
          <p className="head__sub">
            {state.projects.length} jobs for 12 clients, from berth surveys to a lighthouse.
          </p>
        </div>
        <div className="head__actions">
          <button type="button" className="btn" onClick={() => setModal({ type: 'logTime' })}>
            <Icon name="clock" size="sm" />
            <span>Log time</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setModal({ type: 'newProject' })}
          >
            <Icon name="plus" size="sm" />
            <span>New project</span>
          </button>
        </div>
      </div>

      <div className="ptools">
        <div className="chips">
          {[
            ['All', counts.all],
            ['In motion', counts.motion],
            ['Waiting', counts.waiting],
            ['Delivered', counts.delivered],
          ].map(([key, n]) => (
            <button
              key={key}
              type="button"
              className={`chip ${filter === key ? 'is-on' : ''}`}
              onClick={() => setFilter(key)}
            >
              <span>{key}</span>
              <span className="chip__n">{n}</span>
            </button>
          ))}
        </div>

        <div className="ptools__right">
          <div className="searchin">
            <Icon name="search" size="sm" />
            <input
              className="input"
              placeholder="Find a project"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Segmented options={['Cards', 'Table']} value={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {viewMode === 'Cards' ? (
        <div className="pgrid">
          {filtered.map((p) => {
            const crew = TEAM.filter((m) => p.crew.includes(m.id));
            const openTasks = state.tasks.filter(
              (t) => t.projectId === p.id && t.lane !== 'Done'
            ).length;
            return (
              <article
                key={p.id}
                className="pcard"
                style={{ '--cc': p.color }}
                onClick={() => navigate(`#/projects/${p.id}`)}
              >
                <div className="pcard__top">
                  <div className="ptile">
                    <Icon name="anchor" size="sm" />
                  </div>
                  <span className={`tag ${statusTone(p.status)}`}>{p.status}</span>
                </div>
                <div>
                  <h3 className="pcard__name">{p.name}</h3>
                  <p className="pcard__sub">
                    {p.client} · {p.site}
                  </p>
                </div>
                <div className="pcard__prog">
                  <div className="pcard__progrow">
                    <span>Progress</span>
                    <span>{p.progress}%</span>
                  </div>
                  <Meter
                    value={p.progress}
                    max={100}
                    tone={p.hoursLogged > p.budgetHours ? 'bad' : p.status === 'Delivered' ? 'good' : ''}
                  />
                </div>
                <div className="pcard__foot">
                  <div className="avstack">
                    {crew.map((m) => (
                      <span key={m.id} className="av av--sm" style={{ '--av': m.color }}>
                        {m.initials}
                      </span>
                    ))}
                  </div>
                  <span>
                    {p.status === 'Delivered'
                      ? `Handed over ${p.due.slice(5)}`
                      : `${openTasks} open · Due ${p.due.slice(5)}`}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ptable-wrap">
          <table className="ptable">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Lead</th>
                <th>Progress</th>
                <th>Hours</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const lead = TEAM.find((m) => m.id === p.leadId);
                return (
                  <tr key={p.id} onClick={() => navigate(`#/projects/${p.id}`)}>
                    <td>
                      <strong>{p.name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        {p.client} · {p.site}
                      </div>
                    </td>
                    <td>
                      <span className={`tag ${statusTone(p.status)}`}>{p.status}</span>
                    </td>
                    <td>{lead?.name}</td>
                    <td style={{ minWidth: '130px' }}>
                      <Meter value={p.progress} max={100} />
                    </td>
                    <td>
                      {p.hoursLogged} / {p.budgetHours} h
                    </td>
                    <td>{p.due}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
