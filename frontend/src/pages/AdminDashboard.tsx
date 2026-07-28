import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, Lead, isApiError } from '../lib/api';

const STATUSES: Lead['status'][] = ['NEW', 'CONTACTED', 'CLOSED'];

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading');

  async function load() {
    setState('loading');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const data = await api.get<Lead[]>(`/api/admin/leads?${params.toString()}`);
      setLeads(data);
      setState('ready');
    } catch {
      setState('error');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleStatusChange(id: string, status: Lead['status']) {
    try {
      await api.patch<Lead>(`/api/admin/leads/${id}/status`, { status });
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    } catch (err) {
      alert(isApiError(err) ? err.message : 'Could not update status.');
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <h1 className="text-base font-semibold">LeadDesk Admin</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-500">{admin?.email}</span>
            <button onClick={handleLogout} className="btn-secondary !min-h-0 !py-1.5 text-sm">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-4 flex gap-3">
          <input
            className="input max-w-xs"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {state === 'loading' && <div className="card py-12 text-center text-neutral-400">Loading…</div>}
        {state === 'error' && (
          <div className="card border-red-200 bg-red-50 py-8 text-center text-red-700">
            Couldn't load leads.{' '}
            <button onClick={load} className="underline">Try again</button>
          </div>
        )}
        {state === 'ready' && leads.length === 0 && (
          <div className="card py-12 text-center text-neutral-400">No leads match your filters.</div>
        )}

        {state === 'ready' && leads.length > 0 && (
          <div className="card overflow-hidden !p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Budget</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Received</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-neutral-100 last:border-0">
                    <td className="px-4 py-3 font-medium">{lead.name}</td>
                    <td className="px-4 py-3 text-neutral-500">{lead.email}</td>
                    <td className="px-4 py-3">{lead.budgetRange}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-neutral-500">{lead.message || '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded border border-neutral-300 px-2 py-1 text-sm"
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead['status'])}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-neutral-400">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
