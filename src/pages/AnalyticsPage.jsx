import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Segmented, Tabs } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { ANALYTICS_SERIES, TEAM } from '../data/seed';
import { Icon } from '../lib/icons';
import { gsap, Meter, prefersReducedMotion, SplitHeading, useViewEnter } from '../lib/motion';

function buildAreaSvg(values, compare) {
  const W = 560;
  const H = 190;
  const padY = 16;
  const max = Math.max(...values, ...compare, 1);
  const stepX = values.length > 1 ? W / (values.length - 1) : W;

  const toPts = (arr) =>
    arr.map((v, i) => [
      +(i * stepX).toFixed(1),
      +(H - padY - (v / max) * (H - padY * 2)).toFixed(1),
    ]);

  const pts = toPts(values);
  const cmpPts = toPts(compare);

  const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaD = `${lineD} L${W},${H} L0,${H} Z`;
  const cmpD = cmpPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');

  return { W, H, pts, lineD, areaD, cmpD };
}

export default function AnalyticsPage() {
  const { state, route, navigate, showToast } = useApp();
  const activeTab =
    route.sub === 'projects' ? 'projects' : route.sub === 'people' ? 'people' : 'hours';
  const viewRef = useViewEnter([activeTab]);

  const [span, setSpan] = useState('Month');
  const [projScope, setProjScope] = useState('Live');
  const [hoverIdx, setHoverIdx] = useState(null);
  const areaLineRef = useRef(null);

  const series = ANALYTICS_SERIES[span];
  const chart = useMemo(
    () => buildAreaSvg(series.values, series.compare),
    [series]
  );

  useEffect(() => {
    const el = areaLineRef.current;
    if (!el || activeTab !== 'hours' || prefersReducedMotion()) return;
    const len = el.getTotalLength?.() || 600;
    gsap.fromTo(
      el,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.7, ease: 'expo.out' }
    );
  }, [span, activeTab, chart.lineD]);

  const disciplines = [
    { name: 'Survey', hours: 342, pct: 30 },
    { name: 'Engineering', hours: 398, pct: 35 },
    { name: 'Field', hours: 251, pct: 22 },
    { name: 'Environment', hours: 148, pct: 13 },
  ];

  const scopedProjects = state.projects.filter(
    (p) => projScope === 'All' || p.status !== 'Delivered'
  );
  const sortedByBurn = [...scopedProjects].sort(
    (a, b) => b.hoursLogged / b.budgetHours - a.hoursLogged / a.budgetHours
  );
  const overBudgetCount = state.projects.filter((p) => p.hoursLogged > p.budgetHours).length;

  const rankedPeople = [...TEAM].sort((a, b) => b.monthHours - a.monthHours);

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Analytics" className="head__title" />
          <p className="head__sub">
            Every hour the crew logged, by day, by project and by person.
          </p>
        </div>
        <div className="head__actions">
          <button
            type="button"
            className="btn"
            onClick={() => showToast('Weekly analytics summary emailed to Inès (demo).')}
          >
            <Icon name="mail" size="sm" />
            <span>Email report</span>
          </button>
        </div>
      </div>

      <Tabs
        items={[
          { key: 'hours', label: 'Hours' },
          { key: 'projects', label: 'Projects' },
          { key: 'people', label: 'People' },
        ]}
        activeKey={activeTab}
        onChange={(k) => navigate(`#/analytics/${k}`)}
      />

      {activeTab === 'hours' && (
        <>
          <div className="stats">
            <div className="stat stat--hero">
              <div className="stat__top">
                <span className="stat__label">Hours logged</span>
              </div>
              <div className="stat__n">{series.logged}</div>
              <div className="stat__foot">
                <span>{series.delta}</span>
              </div>
            </div>
            <div className="stat">
              <div className="stat__top">
                <span className="stat__label">Per working day</span>
              </div>
              <div className="stat__n">{series.perDay}</div>
              <div className="stat__foot">
                <span>{series.perDaySub}</span>
              </div>
            </div>
            <div className="stat">
              <div className="stat__top">
                <span className="stat__label">Field hours</span>
              </div>
              <div className="stat__n">{series.field}</div>
              <div className="stat__foot">
                <span>{series.fieldSub}</span>
              </div>
            </div>
            <div className="stat">
              <div className="stat__top">
                <span className="stat__label">Projects booked to</span>
              </div>
              <div className="stat__n">{series.booked}</div>
              <div className="stat__foot">
                <span>{series.bookedSub}</span>
              </div>
            </div>
          </div>

          <div className="an">
            <section className="card">
              <div className="card__head">
                <div>
                  <h2 className="card__title">Hours over time</h2>
                  <p className="card__sub">Solid: current span · Dashed: previous span</p>
                </div>
                <Segmented
                  options={['Week', 'Month', 'Quarter']}
                  value={span}
                  onChange={(v) => {
                    setSpan(v);
                    setHoverIdx(null);
                  }}
                  accent
                />
              </div>

              <div className="area">
                {hoverIdx !== null && (
                  <div className="area__tip">
                    {series.labels[hoverIdx]}: {series.values[hoverIdx]} h (prev{' '}
                    {series.compare[hoverIdx]} h)
                  </div>
                )}
                <svg viewBox={`0 0 ${chart.W} ${chart.H + 26}`}>
                  <defs>
                    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <path d={chart.areaD} fill="url(#areaFill)" />
                  <path d={chart.cmpD} className="area__cmp" />
                  <path ref={areaLineRef} d={chart.lineD} className="area__line" />
                  {chart.pts.map(([x, y], i) => (
                    <g key={i}>
                      <text
                        x={x}
                        y={chart.H + 18}
                        textAnchor="middle"
                        fontSize="11"
                        fill="var(--muted)"
                      >
                        {series.labels[i]}
                      </text>
                      <circle
                        cx={x}
                        cy={y}
                        r={hoverIdx === i ? 5.5 : 3.5}
                        fill="var(--accent)"
                        stroke="var(--card)"
                        strokeWidth="2"
                      />
                      <rect
                        x={Math.max(0, x - 28)}
                        y={0}
                        width={56}
                        height={chart.H}
                        fill="transparent"
                        style={{ cursor: 'crosshair' }}
                        onMouseEnter={() => setHoverIdx(i)}
                        onMouseLeave={() => setHoverIdx(null)}
                      />
                    </g>
                  ))}
                </svg>
              </div>
            </section>

            <section className="card">
              <div className="card__head">
                <h2 className="card__title">By discipline</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {disciplines.map((d) => (
                  <div key={d.name} className="field">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      <span>{d.name}</span>
                      <span>
                        {d.hours} h · {d.pct}%
                      </span>
                    </div>
                    <Meter value={d.pct} max={40} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {activeTab === 'projects' && (
        <div className="an an--2">
          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Hours against budget</h2>
              <Segmented options={['Live', 'All']} value={projScope} onChange={setProjScope} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {sortedByBurn.slice(0, 9).map((p) => {
                const pct = Math.round((p.hoursLogged / p.budgetHours) * 100);
                const over = p.hoursLogged > p.budgetHours;
                return (
                  <div key={p.id} className="field">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      <span>{p.name}</span>
                      <span style={{ color: over ? 'var(--bad)' : 'var(--muted)' }}>
                        {pct}% of {p.budgetHours} h ({p.hoursLogged} h)
                      </span>
                    </div>
                    <Meter value={p.hoursLogged} max={p.budgetHours} tone={over ? 'bad' : ''} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Burn vs progress</h2>
              <span className="tag is-bad">{overBudgetCount} over budget</span>
            </div>
            <div>
              {sortedByBurn.slice(0, 6).map((p) => {
                const burnPct = Math.round((p.hoursLogged / p.budgetHours) * 100);
                const behind = burnPct > p.progress + 10;
                return (
                  <div key={p.id} className="burn__row">
                    <div className="burn__head">
                      <span>{p.name}</span>
                      {behind && <span className="tag is-warn">Behind</span>}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                      Hours used ({burnPct}%) vs Work done ({p.progress}%)
                    </div>
                    <Meter
                      value={burnPct}
                      max={130}
                      tone={p.hoursLogged > p.budgetHours ? 'bad' : ''}
                    />
                    <Meter value={p.progress} max={100} tone="good" />
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'people' && (
        <div className="an">
          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Hours per week</h2>
              <span className="card__sub">Oct 5 – Nov 9</span>
            </div>
            <div className="heat">
              <div />
              {['Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9'].map((w) => (
                <div key={w} style={{ textAlign: 'center', fontWeight: 700, color: 'var(--muted)' }}>
                  {w}
                </div>
              ))}
              {TEAM.map((m) => (
                <React.Fragment key={m.id}>
                  <div style={{ fontWeight: 600 }}>{m.name}</div>
                  {m.heat.map((h, i) => (
                    <div key={i} className={`heat__cell ${h >= 40 ? 'is-peak' : ''}`}>
                      {h}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card__head">
              <div>
                <h2 className="card__title">Last 30 days</h2>
                <p className="card__sub">Who carried the most</p>
              </div>
            </div>
            <div className="top3">
              {rankedPeople.slice(0, 3).map((m, i) => (
                <div key={m.id} className={`top3__p ${i === 0 ? 'is-0' : ''}`}>
                  <strong>{m.monthHours} h</strong>
                  <span>{m.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rankedPeople.map((m) => (
                <div key={m.id} className="field">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12.5px',
                      fontWeight: 600,
                    }}
                  >
                    <span>{m.name}</span>
                    <span>{m.monthHours} h</span>
                  </div>
                  <Meter value={m.monthHours} max={170} />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
