import React, { useMemo, useState } from 'react';
import { Tabs } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { TEAM } from '../data/seed';
import { Icon } from '../lib/icons';
import { Meter, Sparkline, SplitHeading, useViewEnter } from '../lib/motion';

export default function TeamPage() {
  const { state, route, navigate, setModal, showToast } = useApp();
  const activeTab = route.sub === 'workload' ? 'workload' : 'people';
  const memberId = route.sub === 'people' && route.detail ? route.detail : null;
  const viewRef = useViewEnter([activeTab, memberId]);

  const [search, setSearch] = useState('');
  const [disc, setDisc] = useState('Everyone');

  const filteredCrew = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEAM.filter((m) => {
      if (disc !== 'Everyone' && m.discipline !== disc) return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !m.role.toLowerCase().includes(q) &&
        !m.base.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, disc]);

  // Member profile sub-route
  if (memberId) {
    const person = TEAM.find((m) => m.id === memberId) || TEAM[0];
    const openTasks = state.tasks.filter((t) => t.assigneeId === person.id && t.lane !== 'Done');
    const personProjects = state.projects.filter((p) => p.crew.includes(person.id));
    const loggedThisWeek = person.cardWeekHours ?? person.weekHours;

    return (
      <div className="view" ref={viewRef}>
        <div>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => navigate('#/team/people')}
          >
            ← Crew
          </button>
        </div>

        <section className="card prof__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="av av--xl" style={{ '--av': person.color }}>
              {person.initials}
              {person.online && <span className="av__on" />}
            </span>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700 }}>{person.name}</h1>
              <p className="card__sub">
                {person.role} · {person.base} · {person.discipline}
              </p>
            </div>
          </div>
          <div className="head__actions">
            <button
              type="button"
              className="btn"
              onClick={() => showToast(`Composing email to ${person.email} (demo).`)}
            >
              <Icon name="mail" size="sm" />
              <span>Email</span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => showToast(`Calling ${person.name}… (demo)`)}
            >
              <Icon name="phone" size="sm" />
              <span>Call</span>
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setModal({ type: 'newTask', payload: { assigneeId: person.id } })}
            >
              <Icon name="plus" size="sm" />
              <span>Assign task</span>
            </button>
          </div>
        </section>

        <div className="prof__grid">
          <section className="card">
            <div className="card__head">
              <h2 className="card__title">This week</h2>
              <span className="tag">
                {loggedThisWeek} / {person.capacity} h
              </span>
            </div>
            <Meter
              value={person.weekHours}
              max={person.capacity}
              tone={person.weekHours / person.capacity > 0.85 ? 'warn' : ''}
            />
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)', marginBottom: 8 }}>
                Last 13 weeks
              </div>
              <Sparkline points={person.spark} width={320} height={70} />
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Open tasks ({openTasks.length})</h2>
            </div>
            <div className="pdet__tasks">
              {openTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="pdet__task"
                  style={{ textAlign: 'left' }}
                  onClick={() => navigate(`#/tasks/board/${t.id}`)}
                >
                  <span style={{ flex: 1 }}>{t.title}</span>
                  <span className="tag">{t.lane}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Projects ({personProjects.length})</h2>
            </div>
            <div className="pdet__tasks">
              {personProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pdet__task"
                  style={{ textAlign: 'left' }}
                  onClick={() => navigate(`#/projects/${p.id}`)}
                >
                  <span className="plist2__dot" style={{ background: p.color }} />
                  <span style={{ flex: 1 }}>{p.name}</span>
                  <span className="tag">{p.status}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Team" className="head__title" />
          <p className="head__sub">
            8 people across survey, engineering, field and environment.
          </p>
        </div>
        <div className="head__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => showToast('Invite sent (demo) — they’ll show up once they accept.')}
          >
            <Icon name="plus" size="sm" />
            <span>Invite</span>
          </button>
        </div>
      </div>

      <Tabs
        items={[
          { key: 'people', label: 'Crew' },
          { key: 'workload', label: 'Workload' },
        ]}
        activeKey={activeTab}
        onChange={(k) => navigate(`#/team/${k}`)}
      />

      {activeTab === 'people' ? (
        <>
          <div className="ptools">
            <div className="chips">
              {[
                ['Everyone', 8],
                ['Survey', 2],
                ['Engineering', 3],
                ['Field', 2],
                ['Environment', 1],
              ].map(([d, n]) => (
                <button
                  key={d}
                  type="button"
                  className={`chip ${disc === d ? 'is-on' : ''}`}
                  onClick={() => setDisc(d)}
                >
                  <span>{d}</span>
                  <span className="chip__n">{n}</span>
                </button>
              ))}
            </div>
            <div className="searchin">
              <Icon name="search" size="sm" />
              <input
                className="input"
                placeholder="Find someone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="mgrid">
            {filteredCrew.map((m) => {
              const open = state.tasks.filter(
                (t) => t.assigneeId === m.id && t.lane !== 'Done'
              ).length;
              const weekH = m.cardWeekHours ?? m.weekHours;
              return (
                <article
                  key={m.id}
                  className="mcard"
                  onClick={() => navigate(`#/team/people/${m.id}`)}
                >
                  <div className="mcard__top">
                    <span className="av av--lg" style={{ '--av': m.color }}>
                      {m.initials}
                      {m.online && <span className="av__on" />}
                    </span>
                    <span className="tag">{m.discipline}</span>
                  </div>
                  <div>
                    <div className="mcard__name">{m.name}</div>
                    <div className="mcard__role">{m.role}</div>
                    <div className="mcard__role">{m.base}</div>
                  </div>
                  <Sparkline points={m.spark} />
                  <div className="mcard__foot">
                    <span>{open} open</span>
                    <span>{weekH} h this week</span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <section className="card">
          <div className="card__head">
            <h2 className="card__title">This week</h2>
            <span className="tag is-good">Everyone fits</span>
          </div>
          <div className="wl__list">
            {TEAM.map((m) => {
              const open = state.tasks.filter(
                (t) => t.assigneeId === m.id && t.lane !== 'Done'
              ).length;
              const ratio = m.weekHours / m.capacity;
              return (
                <div key={m.id} className="wl__row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="av" style={{ '--av': m.color }}>
                      {m.initials}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{m.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{m.role}</div>
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        color: 'var(--muted)',
                        marginBottom: 5,
                      }}
                    >
                      <span>
                        {m.weekHours} h of {m.capacity}
                      </span>
                      <span>{Math.round(ratio * 100)}%</span>
                    </div>
                    <Meter
                      value={m.weekHours}
                      max={m.capacity}
                      tone={ratio > 0.85 ? 'warn' : ''}
                    />
                  </div>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)', textAlign: 'right' }}>
                    {open} open
                  </span>
                  <button
                    type="button"
                    className="iconbtn iconbtn--sm"
                    aria-label={`Assign task to ${m.name}`}
                    onClick={() => setModal({ type: 'newTask', payload: { assigneeId: m.id } })}
                  >
                    <Icon name="plus" size="sm" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
