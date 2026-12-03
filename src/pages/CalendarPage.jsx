import React, { useMemo, useState } from 'react';
import { Tabs } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { TEAM, TIDE_WINDOWS } from '../data/seed';
import { Icon } from '../lib/icons';
import { SplitHeading, useViewEnter } from '../lib/motion';

function kindClass(kind) {
  if (kind === 'Site visit') return 'is-site';
  if (kind === 'Deadline') return 'is-dead';
  if (kind === 'Review') return 'is-rev';
  return '';
}

function buildMonthCells(year, monthIdx) {
  const first = new Date(year, monthIdx, 1);
  const startDow = (first.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const prevDays = new Date(year, monthIdx, 0).getDate();

  const cells = [];
  for (let i = 0; i < 35; i++) {
    const dayOffset = i - startDow + 1;
    let d;
    let out = false;
    if (dayOffset <= 0) {
      d = new Date(year, monthIdx - 1, prevDays + dayOffset);
      out = true;
    } else if (dayOffset > daysInMonth) {
      d = new Date(year, monthIdx + 1, dayOffset - daysInMonth);
      out = true;
    } else {
      d = new Date(year, monthIdx, dayOffset);
    }
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    cells.push({ date: d, iso, dayNum: d.getDate(), out });
  }
  return cells;
}

export default function CalendarPage() {
  const { state, route, navigate, setModal } = useApp();
  const activeTab = route.sub === 'agenda' ? 'agenda' : 'month';
  const viewRef = useViewEnter([activeTab]);

  const [monthOffset, setMonthOffset] = useState(0); // 0 => November 2026
  const [selectedIso, setSelectedIso] = useState('2026-11-09');

  const viewDate = new Date(2026, 10 + monthOffset, 1);
  const monthLabel = viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const cells = useMemo(
    () => buildMonthCells(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate]
  );

  const selectedEvents = state.events.filter((e) => e.date === selectedIso);
  const selectedTide = TIDE_WINDOWS[selectedIso] || '11:10 AM–3:15 PM';

  const agendaDays = useMemo(() => {
    const grouped = {};
    state.events.forEach((ev) => {
      if (!grouped[ev.date]) grouped[ev.date] = [];
      grouped[ev.date].push(ev);
    });
    return Object.keys(grouped)
      .sort()
      .map((iso) => ({ iso, events: grouped[iso] }));
  }, [state.events]);

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Calendar" className="head__title" />
          <p className="head__sub">
            Meetings, site visits, reviews and deadlines — and the tide the site visits hang on.
          </p>
        </div>
        <div className="head__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setModal({ type: 'bookTime' })}
          >
            <Icon name="plus" size="sm" />
            <span>Book time</span>
          </button>
        </div>
      </div>

      <Tabs
        items={[
          { key: 'month', label: 'Month' },
          { key: 'agenda', label: 'Agenda' },
        ]}
        activeKey={activeTab}
        onChange={(k) => navigate(`#/calendar/${k}`)}
      />

      {activeTab === 'month' ? (
        <div className="cal">
          <section className="card">
            <div className="cal__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 className="card__title">{monthLabel}</h2>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => {
                    setMonthOffset(0);
                    setSelectedIso('2026-11-09');
                  }}
                >
                  Today
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className="iconbtn iconbtn--sm"
                  onClick={() => setMonthOffset((m) => m - 1)}
                  aria-label="Previous month"
                >
                  <Icon name="chevLeft" size="sm" />
                </button>
                <button
                  type="button"
                  className="iconbtn iconbtn--sm"
                  onClick={() => setMonthOffset((m) => m + 1)}
                  aria-label="Next month"
                >
                  <Icon name="chevRight" size="sm" />
                </button>
              </div>
            </div>

            <div className="cal__dows">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="cal__grid">
              {cells.map((cell) => {
                const dayEvents = state.events.filter((e) => e.date === cell.iso);
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    className={`mday ${cell.out ? 'is-out' : ''} ${
                      cell.iso === '2026-11-09' ? 'is-today' : ''
                    } ${selectedIso === cell.iso ? 'is-sel' : ''}`}
                    onClick={() => setSelectedIso(cell.iso)}
                  >
                    <span className="mday__num">{cell.dayNum}</span>
                    <div className="mday__evs">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span key={ev.id} className={`mday__ev ${kindClass(ev.kind)}`}>
                          {ev.title}
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span style={{ fontSize: '10px', color: 'var(--muted)' }}>
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                    <div className="mday__dots">
                      {dayEvents.map((ev) => (
                        <i key={ev.id} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="legend" style={{ marginTop: 14, justifyContent: 'flex-start' }}>
              <span>
                <i style={{ background: 'var(--accent)' }} /> Meeting
              </span>
              <span>
                <i style={{ background: 'var(--good)' }} /> Site visit
              </span>
              <span>
                <i style={{ background: 'var(--bad)' }} /> Deadline
              </span>
              <span>
                <i style={{ background: 'var(--warn)' }} /> Review
              </span>
            </div>
          </section>

          <aside className="card cal__day">
            <div className="card__head">
              <div>
                <h2 className="card__title">
                  {selectedIso === '2026-11-09' ? 'Today · Monday, November 9' : selectedIso}
                </h2>
                <p className="card__sub">{selectedEvents.length} booked</p>
              </div>
            </div>

            <div className="tidepill">
              <Icon name="wave" size="sm" />
              <span>Field window {selectedTide}</span>
            </div>

            <div className="evlist">
              {selectedEvents.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
                  Nothing booked for this day.
                </p>
              ) : (
                selectedEvents.map((ev) => {
                  const proj = state.projects.find((p) => p.id === ev.projectId);
                  const attendees = TEAM.filter((m) => (ev.attendees || []).includes(m.id));
                  return (
                    <div key={ev.id} className="evrow">
                      <div className="evrow__top">
                        <span>
                          {ev.start} · {ev.length}
                        </span>
                        <span className={`tag ${kindClass(ev.kind)}`}>{ev.kind}</span>
                      </div>
                      <div className="evrow__title">{ev.title}</div>
                      <div className="evrow__meta">
                        <span>
                          {ev.location} · {proj?.name}
                        </span>
                        <div className="avstack">
                          {attendees.map((m) => (
                            <span key={m.id} className="av av--sm" style={{ '--av': m.color }}>
                              {m.initials}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      ) : (
        <div className="agenda">
          {agendaDays.map(({ iso, events }) => {
            const d = new Date(iso + 'T12:00:00');
            const dayNum = d.getDate();
            const mon = d.toLocaleString('en-US', { month: 'short' });
            const dow = d.toLocaleString('en-US', { weekday: 'short' });
            const tag =
              iso === '2026-11-09' ? 'Today' : iso === '2026-11-10' ? 'Tomorrow' : '';
            return (
              <section key={iso} className="card">
                <div className="agenda__head">
                  <div className="agenda__date">
                    <strong>{dayNum}</strong>
                    <span>{mon}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '15px' }}>
                      {dow} {tag && <span className="tag is-accent">{tag}</span>}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--good)', fontWeight: 600 }}>
                      Field window {TIDE_WINDOWS[iso] || '11:00 AM–3:05 PM'}
                    </div>
                  </div>
                  <span className="tag">{events.length}</span>
                </div>
                <div className="evlist">
                  {events.map((ev) => (
                    <div key={ev.id} className="evrow">
                      <div className="evrow__top">
                        <span>
                          {ev.start} · {ev.length}
                        </span>
                        <span className={`tag ${kindClass(ev.kind)}`}>{ev.kind}</span>
                      </div>
                      <div className="evrow__title">{ev.title}</div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
