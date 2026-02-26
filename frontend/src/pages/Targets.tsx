import { useState, useEffect } from 'react';
import {
    Users, Plus, Search, RefreshCw, TrendingDown,
    AlertCircle, ShieldCheck, Mail,
    Building2, ChevronDown, ChevronUp, BarChart3
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Target {
    id: string;
    email: string;
    full_name: string;
    department: string;
    phone_number?: string;
    risk_score: number;
    campaigns_participated: string[];
    created_at: string;
}

// ─── Mock data fallback ────────────────────────────────────────────────────
const MOCK_TARGETS: Target[] = [
    { id: '1', email: 'john.doe@corp.local', full_name: 'John Doe', department: 'Engineering', risk_score: 68, campaigns_participated: ['CAMP-001', 'CAMP-003'], created_at: '2025-01-10T00:00:00Z' },
    { id: '2', email: 'jane.smith@corp.local', full_name: 'Jane Smith', department: 'HR', risk_score: 90, campaigns_participated: ['CAMP-001'], created_at: '2025-01-11T00:00:00Z' },
    { id: '3', email: 'mike.ceo@corp.local', full_name: 'Mike Richardson', department: 'Executive', risk_score: 40, campaigns_participated: ['CAMP-001', 'CAMP-002', 'CAMP-003'], created_at: '2025-01-12T00:00:00Z' },
    { id: '4', email: 'sara.finance@corp.local', full_name: 'Sara Patel', department: 'Finance', risk_score: 55, campaigns_participated: ['CAMP-002'], created_at: '2025-01-14T00:00:00Z' },
    { id: '5', email: 'dev.intern@corp.local', full_name: 'Intern Dev', department: 'Engineering', risk_score: 100, campaigns_participated: [], created_at: '2025-02-01T00:00:00Z' },
    { id: '6', email: 'alice.ops@corp.local', full_name: 'Alice Ops', department: 'Operations', risk_score: 75, campaigns_participated: ['CAMP-001'], created_at: '2025-02-05T00:00:00Z' },
];

// ─── Risk Score Badge ──────────────────────────────────────────────────────
function RiskBadge({ score }: { score: number }) {
    const color = score >= 90 ? 'text-hacker-green border-hacker-green bg-hacker-green/10'
        : score >= 65 ? 'text-yellow-400 border-yellow-400 bg-yellow-900/15'
            : score >= 40 ? 'text-orange-400 border-orange-400 bg-orange-900/15'
                : 'text-hacker-red border-hacker-red bg-hacker-red/10';

    const label = score >= 90 ? 'SAFE' : score >= 65 ? 'MODERATE' : score >= 40 ? 'RISKY' : 'CRITICAL';

    return (
        <div className={`flex flex-col items-center border rounded px-3 py-1.5 ${color} font-mono`}>
            <span className="text-lg font-bold leading-tight">{score}</span>
            <span className="text-[9px] font-bold">{label}</span>
        </div>
    );
}

// ─── Risk Score Bar ────────────────────────────────────────────────────────
function RiskBar({ score }: { score: number }) {
    const barColor = score >= 90 ? 'bg-hacker-green' : score >= 65 ? 'bg-yellow-400' : score >= 40 ? 'bg-orange-400' : 'bg-hacker-red';
    return (
        <div className="w-full bg-hacker-border/30 rounded-full h-1.5 overflow-hidden">
            <div className={`${barColor} h-full rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
        </div>
    );
}

// ─── Add Target Modal ──────────────────────────────────────────────────────
function AddTargetModal({ onClose, onAdd }: { onClose: () => void; onAdd: (t: Partial<Target>) => void }) {
    const [form, setForm] = useState({ email: '', full_name: '', department: '', phone_number: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const depts = ['Engineering', 'HR', 'Finance', 'Operations', 'Executive', 'Marketing', 'Sales', 'Legal'];

    const handleSubmit = async () => {
        if (!form.email || !form.full_name || !form.department) {
            setError('Email, full name, and department are required.');
            return;
        }
        setLoading(true); setError('');
        try {
            const token = localStorage.getItem('token') || '';
            const res = await fetch('http://localhost:8000/api/v1/targets/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Failed to create target');
            onAdd(data);
            onClose();
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-hacker-surface border border-hacker-green/50 rounded-lg w-full max-w-md shadow-[0_0_40px_rgba(0,255,65,0.15)]">
                <div className="flex items-center justify-between p-5 border-b border-hacker-border">
                    <div className="flex items-center gap-2">
                        <Plus className="w-5 h-5 text-hacker-green" />
                        <span className="font-mono font-bold text-white">ADD_TARGET</span>
                    </div>
                    <button onClick={onClose} className="text-hacker-muted hover:text-white transition-colors">✕</button>
                </div>
                <div className="p-5 space-y-4">
                    {[
                        { key: 'email', label: 'EMAIL *', placeholder: 'john.doe@company.com', type: 'email' },
                        { key: 'full_name', label: 'FULL NAME *', placeholder: 'John Doe', type: 'text' },
                        { key: 'phone_number', label: 'PHONE (optional)', placeholder: '+1-555-555-5555', type: 'text' },
                    ].map(field => (
                        <div key={field.key}>
                            <label className="block text-hacker-muted text-xs font-mono mb-1">{field.label}</label>
                            <input
                                type={field.type}
                                value={(form as any)[field.key]}
                                onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                                placeholder={field.placeholder}
                                className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors"
                            />
                        </div>
                    ))}
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">DEPARTMENT *</label>
                        <select
                            value={form.department}
                            onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors"
                        >
                            <option value="">Select department...</option>
                            {depts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}
                    <div className="flex gap-3 pt-2">
                        <button onClick={onClose} className="flex-1 px-4 py-2 border border-hacker-border text-hacker-muted rounded text-sm hover:text-white transition-all font-mono">CANCEL</button>
                        <button
                            onClick={handleSubmit} disabled={loading}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded text-sm font-mono font-bold hover:bg-hacker-green/20 transition-all disabled:opacity-50"
                        >
                            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            {loading ? 'SAVING...' : 'ADD TARGET'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Target Row ────────────────────────────────────────────────────────────
function TargetRow({ target }: { target: Target }) {
    const [expanded, setExpanded] = useState(false);
    return (
        <>
            <tr
                className="border-b border-hacker-border/40 hover:bg-hacker-surface_hover/50 transition-colors cursor-pointer"
                onClick={() => setExpanded(e => !e)}
            >
                <td className="px-4 py-3">
                    <div>
                        <p className="text-white font-mono text-sm font-bold">{target.full_name}</p>
                        <p className="text-hacker-muted text-xs flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" />{target.email}</p>
                    </div>
                </td>
                <td className="px-4 py-3">
                    <span className="flex items-center gap-1 text-hacker-muted text-sm font-mono">
                        <Building2 className="w-3 h-3" />{target.department}
                    </span>
                </td>
                <td className="px-4 py-3">
                    <RiskBadge score={target.risk_score} />
                </td>
                <td className="px-4 py-3">
                    <span className="text-hacker-muted text-xs font-mono">{target.campaigns_participated.length} campaign{target.campaigns_participated.length !== 1 ? 's' : ''}</span>
                </td>
                <td className="px-4 py-3 text-right">
                    {expanded ? <ChevronUp className="w-4 h-4 text-hacker-muted ml-auto" /> : <ChevronDown className="w-4 h-4 text-hacker-muted ml-auto" />}
                </td>
            </tr>
            {expanded && (
                <tr className="border-b border-hacker-border/20 bg-black/20">
                    <td colSpan={5} className="px-6 py-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                            <div><span className="text-hacker-muted">TARGET_ID</span><br /><span className="text-white">{target.id}</span></div>
                            <div><span className="text-hacker-muted">PHONE</span><br /><span className="text-white">{target.phone_number || 'N/A'}</span></div>
                            <div><span className="text-hacker-muted">ENROLLED</span><br /><span className="text-white">{new Date(target.created_at).toLocaleDateString()}</span></div>
                            <div><span className="text-hacker-muted">CAMPAIGNS</span><br /><span className="text-hacker-green">{target.campaigns_participated.join(', ') || 'None'}</span></div>
                        </div>
                        <div className="mt-3">
                            <p className="text-hacker-muted text-[10px] mb-1">RISK SCORE PROGRESS</p>
                            <RiskBar score={target.risk_score} />
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function Targets() {
    const [targets, setTargets] = useState<Target[]>(MOCK_TARGETS);
    const [search, setSearch] = useState('');
    const [deptFilter, setDeptFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState<'risk_asc' | 'risk_desc' | 'name'>('name');
    const [showAddModal, setShowAddModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const departments = ['ALL', ...Array.from(new Set(targets.map(t => t.department))).sort()];

    const fetchTargets = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token') || '';
            const res = await fetch('http://localhost:8000/api/v1/targets/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                if (data.length > 0) setTargets(data);
            }
        } catch (_) { /* use mock data silently */ }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchTargets(); }, []);

    const filtered = targets
        .filter(t =>
            (deptFilter === 'ALL' || t.department === deptFilter) &&
            (t.full_name.toLowerCase().includes(search.toLowerCase()) ||
                t.email.toLowerCase().includes(search.toLowerCase()))
        )
        .sort((a, b) =>
            sortBy === 'risk_asc' ? a.risk_score - b.risk_score
                : sortBy === 'risk_desc' ? b.risk_score - a.risk_score
                    : a.full_name.localeCompare(b.full_name)
        );

    const avgRisk = Math.round(targets.reduce((s, t) => s + t.risk_score, 0) / (targets.length || 1));
    const critical = targets.filter(t => t.risk_score < 40).length;
    const safe = targets.filter(t => t.risk_score >= 90).length;

    return (
        <div className="space-y-6 animate-fade-in text-hacker-text">

            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        <Users className="w-8 h-8 text-hacker-green" />
                        TARGET_REGISTRY
                    </h2>
                    <p className="text-hacker-muted mt-1 text-sm">Manage simulation targets. Track risk scores and campaign participation.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchTargets} disabled={loading} className="p-2 border border-hacker-border text-hacker-muted rounded hover:text-white hover:border-hacker-text transition-all">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-hacker-surface hover:bg-hacker-surface_hover border border-hacker-green rounded text-hacker-green text-sm flex items-center gap-2 shadow-[0_0_10px_rgba(0,255,65,0.2)] hover:shadow-[0_0_20px_rgba(0,255,65,0.4)] transition-all font-mono"
                    >
                        <Plus className="w-4 h-4" /> ADD TARGET
                    </button>
                </div>
            </div>

            {/* Stats Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'TOTAL TARGETS', value: targets.length, icon: Users, color: 'text-white' },
                    { label: 'AVG RISK SCORE', value: avgRisk, icon: BarChart3, color: avgRisk >= 70 ? 'text-hacker-green' : avgRisk >= 50 ? 'text-yellow-400' : 'text-hacker-red' },
                    { label: 'CRITICAL RISK', value: critical, icon: TrendingDown, color: 'text-hacker-red' },
                    { label: 'SAFE', value: safe, icon: ShieldCheck, color: 'text-hacker-green' },
                ].map(stat => (
                    <div key={stat.label} className="bg-hacker-surface border border-hacker-border rounded p-4 flex items-center gap-3">
                        <stat.icon className={`w-8 h-8 ${stat.color} opacity-80`} />
                        <div>
                            <p className={`text-2xl font-bold font-mono ${stat.color}`}>{stat.value}</p>
                            <p className="text-hacker-muted text-[10px] font-mono">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-hacker-muted" />
                    <input
                        value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                        className="w-full bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm pl-9 pr-4 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors"
                    />
                </div>
                <select
                    value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
                    className="bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green"
                >
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select
                    value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green"
                >
                    <option value="name">Sort: Name</option>
                    <option value="risk_asc">Sort: Risk ↑ (Low first)</option>
                    <option value="risk_desc">Sort: Risk ↓ (High first)</option>
                </select>
                <span className="text-hacker-muted text-xs font-mono ml-auto">{filtered.length} target{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Table */}
            <div className="bg-hacker-surface border border-hacker-border rounded overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-hacker-border bg-black/30">
                            {['TARGET', 'DEPARTMENT', 'RISK SCORE', 'CAMPAIGNS', ''].map(h => (
                                <th key={h} className="px-4 py-3 text-left text-[10px] font-mono text-hacker-muted font-bold tracking-widest">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr><td colSpan={5} className="text-center py-12 text-hacker-muted font-mono text-sm">
                                <AlertCircle className="w-8 h-8 mx-auto mb-3 opacity-40" />
                                No targets match your filters.
                            </td></tr>
                        ) : (
                            filtered.map(target => <TargetRow key={target.id} target={target} />)
                        )}
                    </tbody>
                </table>
            </div>

            {showAddModal && (
                <AddTargetModal
                    onClose={() => setShowAddModal(false)}
                    onAdd={t => setTargets(prev => [...prev, t as Target])}
                />
            )}
        </div>
    );
}
