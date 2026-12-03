import React, { useState } from 'react';
import { Segmented, Tabs } from '../components/Overlays';
import { useApp } from '../context/AppContext';
import { Icon } from '../lib/icons';
import { SplitHeading, useViewEnter } from '../lib/motion';

export default function SettingsPage() {
  const {
    state,
    setState,
    route,
    navigate,
    setThemeMode,
    toggleRail,
    exportTasksCsv,
    resetDemoData,
    showToast,
  } = useApp();

  const activeTab = ['notifications', 'appearance', 'data'].includes(route.sub)
    ? route.sub
    : 'profile';
  const viewRef = useViewEnter([activeTab]);

  const [form, setForm] = useState(state.profile);

  const toggleNotif = (key) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: !prev.notifications[key] },
    }));
  };

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Settings" className="head__title" />
          <p className="head__sub">Your profile, what pings you, and how Skerry looks.</p>
        </div>
      </div>

      <Tabs
        items={[
          { key: 'profile', label: 'Profile' },
          { key: 'notifications', label: 'Notifications' },
          { key: 'appearance', label: 'Appearance' },
          { key: 'data', label: 'Data' },
        ]}
        activeKey={activeTab}
        onChange={(k) => navigate(k === 'profile' ? '#/settings' : `#/settings/${k}`)}
      />

      <div className="set">
        {activeTab === 'profile' && (
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              setState((prev) => ({ ...prev, profile: form }));
              showToast('Profile saved.');
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <span className="av av--lg" style={{ '--av': '#cfe6e8' }}>
                IB
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{form.name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>Tidewater Coastal Works</div>
              </div>
            </div>

            <div className="formgrid">
              <div className="field">
                <label>Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Role</label>
                <input
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Based in</label>
                <input
                  className="input"
                  value={form.basedIn}
                  onChange={(e) => setForm({ ...form, basedIn: e.target.value })}
                />
              </div>
            </div>

            <div className="modal__foot" style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setForm(state.profile)}
              >
                Discard
              </button>
              <button type="submit" className="btn btn--primary">
                Save changes
              </button>
            </div>
          </form>
        )}

        {activeTab === 'notifications' && (
          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Notify me about</h2>
            </div>
            {[
              ['taskChanges', 'Task changes', 'When someone moves or reassigns a task you watch.'],
              ['checksMentions', 'Checks and mentions', 'When a teammate asks for a second pair of eyes.'],
              ['fieldWindows', 'Field windows', 'Daily tide window alerts for Falmouth (< 1.6 m).'],
              ['weeklyDigest', 'Weekly digest', 'Monday morning summary of hours and deadlines.'],
            ].map(([key, title, sub]) => (
              <div key={key} className="set__row">
                <div>
                  <div className="set__label">{title}</div>
                  <div className="set__sub">{sub}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.notifications[key]}
                  className={`switch ${state.notifications[key] ? 'is-on' : ''}`}
                  onClick={() => toggleNotif(key)}
                />
              </div>
            ))}
          </section>
        )}

        {activeTab === 'appearance' && (
          <section className="card">
            <div className="field" style={{ marginBottom: 18 }}>
              <label>Theme</label>
              <div className="themes">
                {[
                  ['light', 'Light', 'is-light'],
                  ['dark', 'Dark', 'is-dark'],
                  ['system', 'Match system', 'is-system'],
                ].map(([mode, label, cls]) => (
                  <button
                    key={mode}
                    type="button"
                    className={`theme ${cls} ${state.themeMode === mode ? 'is-on' : ''}`}
                    onClick={(e) => setThemeMode(mode, e)}
                  >
                    <div className="theme__prev">
                      <div className="theme__side" />
                      <div className="theme__pane" />
                    </div>
                    <strong style={{ fontSize: 13 }}>{label}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="set__row">
              <div>
                <div className="set__label">Folded sidebar</div>
                <div className="set__sub">Shortcut: [ — wide screens only</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.rail}
                className={`switch ${state.rail ? 'is-on' : ''}`}
                onClick={toggleRail}
              />
            </div>

            <div className="set__row">
              <div>
                <div className="set__label">Week starts on</div>
              </div>
              <Segmented
                options={['Monday', 'Sunday']}
                value={state.weekStart}
                onChange={(v) => setState((prev) => ({ ...prev, weekStart: v }))}
              />
            </div>
          </section>
        )}

        {activeTab === 'data' && (
          <section className="card">
            <div className="card__head">
              <div>
                <h2 className="card__title">Your data</h2>
                <p className="card__sub">Everything you change is kept in this browser.</p>
              </div>
            </div>

            <div className="set__row">
              <div>
                <div className="set__label">Export tasks</div>
                <div className="set__sub">{state.tasks.length} tasks as a CSV file.</div>
              </div>
              <button type="button" className="btn" onClick={exportTasksCsv}>
                <Icon name="download" size="sm" />
                <span>Export</span>
              </button>
            </div>

            <div className="set__row">
              <div>
                <div className="set__label">Reset demo data</div>
                <div className="set__sub">
                  Puts every project, task, hour and booking back as it was.
                </div>
              </div>
              <button type="button" className="btn btn--danger" onClick={resetDemoData}>
                <Icon name="refresh" size="sm" />
                <span>Reset</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
