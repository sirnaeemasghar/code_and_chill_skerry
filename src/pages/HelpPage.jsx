import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { FAQS } from '../data/seed';
import { Icon } from '../lib/icons';
import { SplitHeading, useViewEnter } from '../lib/motion';

export default function HelpPage() {
  const { state, setState, showToast } = useApp();
  const viewRef = useViewEnter([]);

  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const [ticket, setTicket] = useState({ subject: '', topic: 'Tasks', body: '' });

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.q.toLowerCase().includes(q) ||
        f.a.toLowerCase().includes(q) ||
        f.topic.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="view" ref={viewRef}>
      <div className="head">
        <div>
          <SplitHeading text="Help" className="head__title" />
          <p className="head__sub">
            Answers to the questions people ask most, and a line to the people who built Skerry.
          </p>
        </div>
      </div>

      <div className="help__grid">
        <section className="card">
          <div className="card__head">
            <h2 className="card__title">Questions</h2>
            <span className="tag">
              {filteredFaqs.length} of {FAQS.length}
            </span>
          </div>

          <div className="searchin">
            <Icon name="search" size="sm" />
            <input
              className="input"
              placeholder="Search help — try “clock” or “tide”"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="faq__list">
            {filteredFaqs.map((f) => {
              const isOpen = openId === f.id;
              return (
                <div key={f.id} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq__q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : f.id)}
                  >
                    <span className="tag">{f.topic}</span>
                    <span>{f.q}</span>
                    <Icon name="chevDown" size="sm" className="faq__chev" />
                  </button>
                  {isOpen && <div className="faq__a">{f.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ticket.subject.trim()) return;
              setState((prev) => ({
                ...prev,
                tickets: [
                  {
                    id: Date.now(),
                    subject: ticket.subject.trim(),
                    topic: ticket.topic,
                    created: 'Just now',
                  },
                  ...prev.tickets,
                ],
              }));
              setTicket({ subject: '', topic: 'Tasks', body: '' });
              showToast('Sent to support desk.');
            }}
          >
            <div className="card__head">
              <div>
                <h2 className="card__title">Ask the support desk</h2>
                <p className="card__sub">A person reads every message, weekdays 8–6 UK time.</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label>Subject</label>
                <input
                  className="input"
                  required
                  placeholder="Short summary"
                  value={ticket.subject}
                  onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Topic</label>
                <select
                  className="input"
                  value={ticket.topic}
                  onChange={(e) => setTicket({ ...ticket, topic: e.target.value })}
                >
                  <option>Tasks</option>
                  <option>Time</option>
                  <option>Projects</option>
                  <option>Field</option>
                  <option>Something else</option>
                </select>
              </div>
              <div className="field">
                <label>What happened</label>
                <textarea
                  className="input"
                  placeholder="Include the project or task name if relevant…"
                  value={ticket.body}
                  onChange={(e) => setTicket({ ...ticket, body: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn--primary btn--block">
                Send to support
              </button>
            </div>
          </form>

          <section className="card">
            <div className="card__head">
              <h2 className="card__title">Your tickets</h2>
              <span className="tag">
                {state.tickets.length ? `${state.tickets.length} open` : 'Nothing sent yet'}
              </span>
            </div>
            {state.tickets.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                <strong>No tickets</strong>
                <p style={{ marginTop: 4 }}>Anything you send the support desk is tracked here.</p>
              </div>
            ) : (
              <div className="pdet__tasks">
                {state.tickets.map((t) => (
                  <div key={t.id} className="pdet__task">
                    <span className="tag is-info">{t.topic}</span>
                    <span style={{ flex: 1 }}>{t.subject}</span>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{t.created}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
