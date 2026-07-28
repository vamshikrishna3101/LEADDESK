import { FormEvent, useState } from 'react';
import { api, isApiError } from '../lib/api';

const BUDGET_RANGES = ['Under $1,000', '$1,000 - $5,000', '$5,000 - $20,000', '$20,000+'];

export default function Landing() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/api/leads', { name, email, budgetRange, message });
      setSubmitted(true);
    } catch (err) {
      if (isApiError(err) && err.fields) {
        setErrors(err.fields);
      } else {
        setErrors({ form: isApiError(err) ? err.message : 'Something went wrong. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="card max-w-md">
          <h1 className="mb-2 text-xl font-semibold">Thanks — we've got it.</h1>
          <p className="text-neutral-500">Someone from our team will follow up shortly.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <h1 className="mb-1 text-2xl font-semibold">Let's talk about your project</h1>
          <p className="mb-6 text-neutral-500">Tell us a bit about what you need — we'll be in touch.</p>

          <form onSubmit={handleSubmit} noValidate className="card">
            <div className="mb-4">
              <label className="label" htmlFor="name">Name</label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div className="mb-4">
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>

            <div className="mb-4">
              <label className="label" htmlFor="budget">Budget range</label>
              <select
                id="budget"
                className="input"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
              >
                {BUDGET_RANGES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="label" htmlFor="message">Message (optional)</label>
              <textarea
                id="message"
                className="input"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
              />
            </div>

            {errors.form && <p className="mb-4 text-sm text-red-600">{errors.form}</p>}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-neutral-200 py-4 text-center text-xs text-neutral-400">
      Built for{' '}
      <a href="https://digitalheroesco.com" className="underline hover:text-neutral-600" target="_blank" rel="noreferrer">
        Digital Heroes Training Task
      </a>
    </footer>
  );
}
