import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TEAM, WEEKLY_BARS } from '../data/seed';
import { Icon } from '../lib/icons';
import { gsap, prefersReducedMotion, SplitHeading, useViewEnter, useWaveMotion } from '../lib/motion';

function formatClock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function DashboardPage() {
  const { state, navigate, setModal, showToast, toggleTracker, stopTracker } = useApp();
  const viewRef = useViewEnter([]);
  const wavesRef = useRef(null);
  useWaveMotion(wavesRef);

  const [selectedDay, setSelectedDay] = useState(2); // Tuesday 103% default
  const [countdownMin, setCountdownMin] = useState(220); // 3h 40m

  useEffect(() => {
    const id = setInterval(() => {
      setCountdownMin((m) => (m > 1 ? m - 1 : 220));
    }, 60000);
    return () => clearInterval(id);
  }, []);

  // Animate weekly capsule bars & gauge arc on mount
  useEffect(() => {
    const el = viewRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const bars = el.querySelectorAll('.cap:not(.is-off) .cap__bar');
      if (bars.length) {
        gsap.fromTo(
          bars,
          { scaleY: 0, transformOrigin: 'bottom center' },
          {
            scaleY: 1,
            duration: 1.44,
            stagger: 0.09,
            ease: 'expo.out',
            delay: 0.2,
            clearProps: 'transform',
          }
        );
      }
      const doneArc = el.querySelector('.gauge__arc.is-done');
      const movingArc = el.querySelector('.gauge__arc.is-moving');
      if (movingArc) {
        gsap.fromTo(
          movingArc,
          { strokeDashoffset: 78 },
          { strokeDashoffset: 0, duration: 1.9, delay: 0.28, ease: 'expo.out' }
        );
      }
      if (doneArc) {
        gsap.fromTo(
          doneArc,
          { strokeDashoffset: 47 },
          { strokeDashoffset: 0, duration: 1.9, delay: 0.4, ease: 'expo.out' }
        );
      }
    }, el);
    return () => ctx.revert();
  }, [viewRef]);

  const totalCount = state.projects.length;
  const endedCount = state.projects.filter((p) => p.status === 'Delivered').length;
  const runningCount = state.projects.filter(
    (p) => p.status === 'In progress' || p.status === 'In review'
  ).length;
  const pendingCount = state.projects.filter(
    (p) => p.status === 'Planned' || p.status === 'On hold'
  ).length;

  const trackerTask = state.tasks.find((t) => t.id === state.tracker.taskId) || state.tasks[0];

  const collabRows = [
    { id: 'kofi', task: 'Run survey lines, berth pocket', status: 'Completed', tone: 'is-good' },
    { id: 'mei', task: 'Check rock grading certificates', status: 'In Progress', tone: 'is-warn' },
    { id: 'tomas', task: 'Weekly progress photos to the Trust', status: 'Pending', tone: 'is-bad' },
    { id: 'aanya', task: 'Process soundings and clean the point cloud', status: 'In Progress', tone: 'is-warn' },
  ];

  const upcomingTasks = state.tasks.filter((t) => t.lane !== 'Done').slice(0, 5);
  const cdH = Math.floor(countdownMin / 60);
  const cdM = countdownMin % 60;

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Dashboard" className="head__title" />
          <p className="head__sub">Plan, schedule and deliver every job on the coast with ease.</p>
        </div>
        <div className="head__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setModal({ type: 'newProject' })}
          >
            <Icon name="plus" size="sm" />
            <span>Add project</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => showToast('Drop a CSV of projects here to import them (demo).')}
          >
            <Icon name="upload" size="sm" />
            <span>Import data</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="stats">
        <a
          href="#/projects"
          className="stat stat--hero"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/projects');
          }}
        >
          <div className="stat__top">
            <span className="stat__label">Total Projects</span>
            <span className="stat__arrow">
              <Icon name="arrowUpRight" size="sm" />
            </span>
          </div>
          <div className="stat__n">{totalCount}</div>
          <div className="stat__foot">
            <span className="stat__badge">↑ 2</span>
            <span>Increased from last month</span>
          </div>
        </a>

        <a
          href="#/projects"
          className="stat"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/projects');
          }}
        >
          <div className="stat__top">
            <span className="stat__label">Ended Projects</span>
            <span className="stat__arrow">
              <Icon name="arrowUpRight" size="sm" />
            </span>
          </div>
          <div className="stat__n">{endedCount}</div>
          <div className="stat__foot">
            <span className="stat__badge">↑ 1</span>
            <span>Increased from last month</span>
          </div>
        </a>

        <a
          href="#/projects"
          className="stat"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/projects');
          }}
        >
          <div className="stat__top">
            <span className="stat__label">Running Projects</span>
            <span className="stat__arrow">
              <Icon name="arrowUpRight" size="sm" />
            </span>
          </div>
          <div className="stat__n">{runningCount}</div>
          <div className="stat__foot">
            <span className="stat__badge">↑ 3</span>
            <span>Increased from last month</span>
          </div>
        </a>

        <a
          href="#/projects"
          className="stat"
          onClick={(e) => {
            e.preventDefault();
            navigate('#/projects');
          }}
        >
          <div className="stat__top">
            <span className="stat__label">Pending Project</span>
            <span className="stat__arrow">
              <Icon name="arrowUpRight" size="sm" />
            </span>
          </div>
          <div className="stat__n">{pendingCount}</div>
          <div className="stat__foot">
            <span>Awaiting go-ahead</span>
          </div>
        </a>
      </div>

      {/* Main Bento Grid */}
      <div className="dash__grid">
        <div className="dash__left">
          {/* Project Analytics */}
          <section className="card wbars" data-lift="true">
            <div className="card__head">
              <div>
                <h2 className="card__title">Project Analytics</h2>
                <p className="card__sub">Hours logged last week · 282 h</p>
              </div>
              <span className="tag is-accent">
                {WEEKLY_BARS[selectedDay]?.off
                  ? 'Weekend'
                  : `${WEEKLY_BARS[selectedDay]?.label} · ${WEEKLY_BARS[selectedDay]?.hours} h`}
              </span>
            </div>
            <div className="caps">
              {WEEKLY_BARS.map((b, i) => {
                const heightPx = b.off ? 46 : Math.round((b.hours / 64) * 130);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`cap ${b.off ? 'is-off' : ''} ${selectedDay === i ? 'is-sel' : ''}`}
                    onClick={() => !b.off && setSelectedDay(i)}
                    aria-label={`${b.label}: ${b.hours} hours`}
                  >
                    <div className="cap__track">
                      {!b.off && <span className="cap__tip">{b.pct}%</span>}
                      <div className="cap__bar" style={{ height: `${heightPx}px` }} />
                    </div>
                    <span className="cap__day">{b.day}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reminders */}
          <section className="card remind" data-lift="true">
            <div>
              <div className="card__head">
                <h2 className="card__title">Reminders</h2>
              </div>
              <div className="remind__title">Design review · North Mole</div>
              <div className="remind__meta">Time: 2:00 PM – 3:00 PM</div>
              <div className="remind__count">
                Starts in {cdH} h {cdM} min · Video call
              </div>
              <div className="tidepill">
                <Icon name="wave" size="sm" />
                <span>Field window 10:05 AM–2:10 PM</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={() => showToast('Joining “Design review · North Mole”… (demo)')}
            >
              <Icon name="play" size="sm" />
              <span>Start Meeting</span>
            </button>
          </section>

          {/* Team Collaboration */}
          <section className="card collab" data-lift="true">
            <div className="card__head">
              <h2 className="card__title">Team Collaboration</h2>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => navigate('#/team/people')}
              >
                <Icon name="plus" size="sm" />
                <span>Add Member</span>
              </button>
            </div>
            <div className="collab__list">
              {collabRows.map((row) => {
                const person = TEAM.find((m) => m.id === row.id);
                if (!person) return null;
                return (
                  <a
                    key={row.id}
                    href={`#/team/people/${row.id}`}
                    className="collab__row"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`#/team/people/${row.id}`);
                    }}
                  >
                    <span className="av" style={{ '--av': person.color }}>
                      {person.initials}
                    </span>
                    <div className="collab__info">
                      <div className="collab__name">{person.name}</div>
                      <div className="collab__task">{row.task}</div>
                    </div>
                    <span className={`tag ${row.tone}`}>{row.status}</span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Project Progress */}
          <section className="card prog" data-lift="true">
            <div className="card__head">
              <h2 className="card__title">Project Progress</h2>
            </div>
            <div className="gauge">
              <svg viewBox="0 0 260 140" aria-hidden="true">
                <path
                  d="M 26 126 A 104 104 0 0 1 234 126"
                  className="gauge__arc is-waiting"
                  pathLength="100"
                />
                <path
                  d="M 26 126 A 104 104 0 0 1 234 126"
                  className="gauge__arc is-moving"
                  pathLength="100"
                  strokeDasharray="78 100"
                />
                <path
                  d="M 26 126 A 104 104 0 0 1 234 126"
                  className="gauge__arc is-done"
                  pathLength="100"
                  strokeDasharray="47 100"
                />
              </svg>
              <div className="gauge__center">
                <div className="gauge__pct">47%</div>
                <div className="gauge__sub">Project Ended</div>
              </div>
            </div>
            <div className="legend">
              <span>
                <i style={{ background: 'var(--accent)' }} /> Completed
              </span>
              <span>
                <i style={{ background: 'var(--cyan)' }} /> In Progress
              </span>
              <span>
                <i style={{ background: 'var(--card-3)' }} /> Pending
              </span>
            </div>
          </section>
        </div>

        <div className="dash__right">
          {/* Project List */}
          <section className="card plist2" data-lift="true">
            <div className="card__head">
              <h2 className="card__title">Project</h2>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setModal({ type: 'newTask' })}
              >
                <Icon name="plus" size="sm" />
                <span>New</span>
              </button>
            </div>
            <div className="plist2__list">
              {upcomingTasks.map((t) => {
                const proj = state.projects.find((p) => p.id === t.projectId);
                return (
                  <a
                    key={t.id}
                    href={`#/tasks/board/${t.id}`}
                    className="plist2__row"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`#/tasks/board/${t.id}`);
                    }}
                  >
                    <span
                      className="plist2__dot"
                      style={{ background: proj?.color || 'var(--accent)' }}
                    />
                    <div className="plist2__info">
                      <div className="plist2__name">{t.title}</div>
                      <div className="plist2__due">Due {t.due.slice(5)}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Time Tracker */}
          <section className="tracker">
            <svg
              className="tracker__waves"
              ref={wavesRef}
              viewBox="0 0 800 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,55 C100,20 200,90 300,55 C400,20 500,90 600,55 C700,20 750,70 800,55 L800,120 L0,120 Z"
                fill="rgba(185,248,255,0.28)"
              />
              <path
                d="M0,74 C120,42 220,104 340,74 C460,42 560,104 680,74 C740,60 770,86 800,74 L800,120 L0,120 Z"
                fill="rgba(255,255,255,0.2)"
              />
              <path
                d="M0,90 C100,70 200,110 300,90 C400,70 500,110 600,90 C700,70 750,100 800,90 L800,120 L0,120 Z"
                fill="rgba(255,255,255,0.16)"
              />
            </svg>
            <div className="tracker__top">
              <span className="tracker__title">Time Tracker</span>
              <span className="tag" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
                {state.tracker.running ? 'Live' : 'Paused'}
              </span>
            </div>
            <div className="tracker__clock">{formatClock(state.tracker.seconds)}</div>
            <div className="tracker__task">{trackerTask?.title}</div>
            <div className="tracker__btns">
              <button
                type="button"
                className="tbtn"
                aria-label={state.tracker.running ? 'Pause' : 'Start'}
                onClick={toggleTracker}
              >
                <Icon name={state.tracker.running ? 'pause' : 'play'} size="sm" />
              </button>
              <button
                type="button"
                className="tbtn tbtn--stop"
                aria-label="Stop and log the time"
                onClick={stopTracker}
              >
                <Icon name="stop" size="sm" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
