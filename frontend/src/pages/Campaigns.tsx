import { useState, useEffect, useCallback } from 'react';
import {
    Cpu, Plus, Play, Pause, Archive, Eye,
    Trash2,
    X, Loader2, AlertTriangle,
    LogIn, CheckCircle2, Shield, RefreshCw, QrCode, Mail,
    Usb, Search, Target, Download
} from 'lucide-react';

const API = 'http://localhost:8000/api/v1';

// ─── Types ─────────────────────────────────────────────────────────────────
interface CampaignTarget { target_id: string; unique_token: string; status: string }
interface Campaign {
    id: string; name: string; module_type: string; status: string;
    base_url: string; created_by: string; targets: CampaignTarget[];
    created_at: string; start_date?: string; end_date?: string;
    authorization_document?: string;
}
interface Target { id: string; email: string; full_name: string; department: string; risk_score: number }

const MODULE_META: Record<string, { label: string; icon: React.ElementType; color: string; border: string }> = {
    qr_phishing: { label: 'QR Phishing', icon: QrCode, color: 'text-hacker-green', border: 'border-hacker-green' },
    email_link: { label: 'Email Link', icon: Mail, color: 'text-blue-400', border: 'border-blue-400' },
    usb_drop: { label: 'USB Drop', icon: Usb, color: 'text-hacker-red', border: 'border-hacker-red' },
};

const STATUS_META: Record<string, { color: string; bg: string; border: string }> = {
    draft: { color: 'text-yellow-400', bg: 'bg-yellow-900/20', border: 'border-yellow-500' },
    active: { color: 'text-hacker-green', bg: 'bg-hacker-green/10', border: 'border-hacker-green' },
    completed: { color: 'text-blue-400', bg: 'bg-blue-900/20', border: 'border-blue-400' },
    archived: { color: 'text-hacker-muted', bg: 'bg-hacker-border/10', border: 'border-hacker-border' },
};

// ─── Auth helpers ───────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('rakhack_token') || ''; }
function authH() { return { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' }; }

// ─── Login Modal ────────────────────────────────────────────────────────────
function LoginModal({ onLogin }: { onLogin: () => void }) {
    const [email, setEmail] = useState('admin_test@rakhack.local');
    const [pass, setPass] = useState('SuperSecretPassword123!');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const login = async () => {
        setLoading(true); setError('');
        try {
            const fd = new FormData();
            fd.append('username', email); fd.append('password', pass);
            const res = await fetch(`${API}/auth/login`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Login failed');
            localStorage.setItem('rakhack_token', data.access_token);
            onLogin();
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-hacker-surface border border-hacker-green/50 rounded-lg w-full max-w-sm shadow-[0_0_50px_rgba(0,255,65,0.15)]">
                <div className="flex items-center gap-3 p-5 border-b border-hacker-border">
                    <LogIn className="w-5 h-5 text-hacker-green" />
                    <span className="font-mono font-bold text-white">OPERATOR_AUTH</span>
                </div>
                <div className="p-5 space-y-4">
                    <p className="text-hacker-muted text-xs font-mono">Authentication required to manage campaigns.</p>
                    {[{ label: 'EMAIL', val: email, set: setEmail, type: 'email' },
                    { label: 'PASSWORD', val: pass, set: setPass, type: 'password' }].map(f => (
                        <div key={f.label}>
                            <label className="block text-hacker-muted text-xs font-mono mb-1">{f.label}</label>
                            <input type={f.type} value={f.val} onChange={e => f.set(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && login()}
                                className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                        </div>
                    ))}
                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}
                    <button onClick={login} disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded font-mono font-bold hover:bg-hacker-green/20 transition-all disabled:opacity-50">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                        {loading ? 'AUTHENTICATING...' : 'AUTHENTICATE'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Create Campaign Modal ──────────────────────────────────────────────────
function CreateCampaignModal({ onClose, onCreate }: { onClose: () => void; onCreate: (c: Campaign) => void }) {
    const [form, setForm] = useState({ name: '', module_type: 'qr_phishing', base_url: 'https://rakhack-lab.local/awareness' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const submit = async () => {
        if (!form.name) { setError('Campaign name is required.'); return; }
        setLoading(true); setError('');
        try {
            const res = await fetch(`${API}/campaigns/`, { method: 'POST', headers: authH(), body: JSON.stringify(form) });
            const data = await res.json();
            if (!res.ok) throw new Error(JSON.stringify(data.detail || data));
            onCreate(data);
        } catch (e: any) { setError(e.message); setLoading(false); }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-hacker-surface border border-hacker-green/50 rounded-lg w-full max-w-md shadow-[0_0_40px_rgba(0,255,65,0.1)]">
                <div className="flex items-center justify-between p-5 border-b border-hacker-border">
                    <div className="flex items-center gap-2"><Plus className="w-5 h-5 text-hacker-green" /><span className="font-mono font-bold text-white">NEW_OPERATION</span></div>
                    <button onClick={onClose} className="text-hacker-muted hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-5 space-y-4">
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">OPERATION NAME *</label>
                        <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            placeholder="e.g. Q4 Phishing Simulation"
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                    </div>
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">MODULE TYPE *</label>
                        <select value={form.module_type} onChange={e => setForm(f => ({ ...f, module_type: e.target.value }))}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors">
                            <option value="qr_phishing">QR Phishing</option>
                            <option value="email_link">Email Link</option>
                            <option value="usb_drop">USB Drop</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">BASE URL (awareness redirect)</label>
                        <input value={form.base_url} onChange={e => setForm(f => ({ ...f, base_url: e.target.value }))}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                    </div>
                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}
                    <div className="flex gap-3 pt-1">
                        <button onClick={onClose} className="flex-1 px-4 py-2 border border-hacker-border text-hacker-muted rounded text-sm hover:text-white transition-all font-mono">CANCEL</button>
                        <button onClick={submit} disabled={loading}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded text-sm font-mono font-bold hover:bg-hacker-green/20 transition-all disabled:opacity-50">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            {loading ? 'CREATING...' : 'CREATE OPERATION'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Campaign Detail Drawer (targets, tokens, status) ───────────────────────
function CampaignDetail({ campaign, allTargets, onClose, onUpdate }: {
    campaign: Campaign; allTargets: Target[];
    onClose: () => void; onUpdate: (c: Campaign) => void;
}) {
    const [addingTarget, setAddingTarget] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [statusLoading, setStatusLoading] = useState(false);

    const meta = MODULE_META[campaign.module_type] || MODULE_META.qr_phishing;
    const sMeta = STATUS_META[campaign.status] || STATUS_META.draft;

    // Enrolled target details
    const enrolledIds = campaign.targets.map(t => t.target_id);
    const enrolledDetails = campaign.targets.map(ct => {
        const t = allTargets.find(x => x.id === ct.target_id);
        return { ...ct, target: t };
    });
    const unenrolledTargets = allTargets.filter(t => !enrolledIds.includes(t.id));

    const updateStatus = async (newStatus: string) => {
        setStatusLoading(true);
        try {
            const res = await fetch(`${API}/campaigns/${campaign.id}`, {
                method: 'PATCH', headers: authH(),
                body: JSON.stringify({ status: newStatus }),
            });
            if (!res.ok) throw new Error(await res.text());
            onUpdate(await res.json());
        } catch (e: any) { setError(e.message); }
        finally { setStatusLoading(false); }
    };

    const addTarget = async () => {
        if (!addingTarget) return;
        setLoading(true); setError('');
        try {
            const res = await fetch(`${API}/campaigns/${campaign.id}/targets?target_id=${addingTarget}`, {
                method: 'POST', headers: authH(),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Failed');
            // Refresh campaign
            const cr = await fetch(`${API}/campaigns/`, { headers: authH() });
            const camps: Campaign[] = await cr.json();
            const updated = camps.find(c => c.id === campaign.id);
            if (updated) onUpdate(updated);
            setAddingTarget('');
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    };

    const removeTarget = async (targetId: string) => {
        try {
            const res = await fetch(`${API}/campaigns/${campaign.id}/targets/${targetId}`, {
                method: 'DELETE', headers: authH(),
            });
            if (!res.ok) throw new Error(await res.text());
            const cr = await fetch(`${API}/campaigns/`, { headers: authH() });
            const camps: Campaign[] = await cr.json();
            const updated = camps.find(c => c.id === campaign.id);
            if (updated) onUpdate(updated);
        } catch (e: any) { setError(e.message); }
    };

    const downloadPayload = async (ct: CampaignTarget) => {
        const endpointMap: Record<string, string> = {
            qr_phishing: `${API}/modules/qr/generate/${campaign.id}/${ct.target_id}`,
            email_link: `${API}/modules/email/generate/${campaign.id}/${ct.target_id}?format=html`,
            usb_drop: `${API}/modules/usb/generate/${campaign.id}/${ct.target_id}?payload_type=html`,
        };
        const url = endpointMap[campaign.module_type];
        if (!url) return;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } });
        if (!res.ok) { setError('Download failed: ' + await res.text()); return; }
        const blob = await res.blob();
        const disposition = res.headers.get('Content-Disposition') || '';
        const fn = disposition.match(/filename=([^;]+)/)?.[1]?.trim() || `payload_${ct.unique_token}`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = fn;
        document.body.appendChild(a); a.click();
        setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 100);
    };

    const nextStatusActions: Record<string, { label: string; icon: React.ElementType; next: string; color: string }[]> = {
        draft: [{ label: 'LAUNCH', icon: Play, next: 'active', color: 'text-hacker-green border-hacker-green' }],
        active: [
            { label: 'COMPLETE', icon: CheckCircle2, next: 'completed', color: 'text-blue-400 border-blue-400' },
            { label: 'SUSPEND', icon: Pause, next: 'draft', color: 'text-yellow-400 border-yellow-400' },
        ],
        completed: [{ label: 'ARCHIVE', icon: Archive, next: 'archived', color: 'text-hacker-muted border-hacker-border' }],
        archived: [],
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center z-50 p-4">
            <div className={`bg-hacker-surface border ${meta.border} rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.9)]`}>
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-hacker-border">
                    <div className="flex items-center gap-3">
                        <meta.icon className={`w-6 h-6 ${meta.color}`} />
                        <div>
                            <p className="text-white font-bold font-mono">{campaign.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${sMeta.color} ${sMeta.bg} ${sMeta.border}`}>
                                    {campaign.status.toUpperCase()}
                                </span>
                                <span className={`text-xs font-mono ${meta.color} opacity-70`}>{meta.label}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-hacker-muted hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* Campaign Info */}
                    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                        {[
                            { label: 'CAMPAIGN ID', val: campaign.id.slice(-8).toUpperCase() },
                            { label: 'CREATED', val: new Date(campaign.created_at).toLocaleDateString() },
                            { label: 'BASE URL', val: campaign.base_url },
                            { label: 'TARGETS ENROLLED', val: campaign.targets.length },
                        ].map(r => (
                            <div key={r.label} className="bg-black/30 rounded p-3 border border-hacker-border/40">
                                <p className="text-hacker-muted mb-1">{r.label}</p>
                                <p className="text-white truncate">{String(r.val)}</p>
                            </div>
                        ))}
                    </div>

                    {/* Status Actions */}
                    {(nextStatusActions[campaign.status] || []).length > 0 && (
                        <div>
                            <p className="text-hacker-muted text-xs font-mono mb-2">STATUS CONTROLS</p>
                            <div className="flex gap-3">
                                {nextStatusActions[campaign.status].map(action => (
                                    <button key={action.next} onClick={() => updateStatus(action.next)}
                                        disabled={statusLoading}
                                        className={`flex items-center gap-2 px-4 py-2 border rounded text-sm font-mono font-bold ${action.color} hover:bg-black/30 transition-all disabled:opacity-50`}>
                                        {statusLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <action.icon className="w-4 h-4" />}
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Enrolled Targets */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-hacker-muted text-xs font-mono">ENROLLED TARGETS ({campaign.targets.length})</p>
                        </div>
                        {enrolledDetails.length === 0 ? (
                            <div className="text-center py-6 text-hacker-muted text-xs font-mono border border-hacker-border/30 rounded">
                                No targets enrolled yet. Add targets below.
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {enrolledDetails.map(ct => (
                                    <div key={ct.target_id} className="flex items-center gap-3 p-3 bg-black/20 rounded border border-hacker-border/30 group">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-white text-sm font-mono font-bold truncate">{ct.target?.full_name || ct.target_id}</p>
                                            <p className="text-hacker-muted text-xs truncate">{ct.target?.email || ''} · {ct.target?.department || ''}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-hacker-muted text-[10px] font-mono">TOKEN</p>
                                            <p className={`${meta.color} text-xs font-mono font-bold tracking-widest`}>{ct.unique_token}</p>
                                        </div>
                                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${ct.status === 'clicked' ? 'text-hacker-red border-hacker-red' : 'text-hacker-muted border-hacker-border/40'}`}>
                                            {ct.status.toUpperCase()}
                                        </span>
                                        <button onClick={() => downloadPayload(ct)} title="Download payload"
                                            className={`${meta.color} opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110`}>
                                            <Download className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => removeTarget(ct.target_id)} title="Remove target"
                                            className="text-hacker-red opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Add Target */}
                    {unenrolledTargets.length > 0 && (
                        <div>
                            <p className="text-hacker-muted text-xs font-mono mb-2">ADD TARGET TO CAMPAIGN</p>
                            <div className="flex gap-2">
                                <select value={addingTarget} onChange={e => setAddingTarget(e.target.value)}
                                    className="flex-1 bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors">
                                    <option value="">-- Select a target --</option>
                                    {unenrolledTargets.map(t => (
                                        <option key={t.id} value={t.id}>{t.full_name} ({t.email})</option>
                                    ))}
                                </select>
                                <button onClick={addTarget} disabled={!addingTarget || loading}
                                    className={`flex items-center gap-2 px-4 py-2 border ${meta.border} ${meta.color} rounded text-sm font-mono font-bold hover:bg-black/30 transition-all disabled:opacity-40`}>
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                    ADD
                                </button>
                            </div>
                        </div>
                    )}

                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}
                </div>
            </div>
        </div>
    );
}

// ─── Campaign Card ───────────────────────────────────────────────────────────
function CampaignCard({ campaign, onView, onStatusChange }: {
    campaign: Campaign;
    onView: () => void;
    onStatusChange: (status: string) => void;
}) {
    const meta = MODULE_META[campaign.module_type] || MODULE_META.qr_phishing;
    const sMeta = STATUS_META[campaign.status] || STATUS_META.draft;
    const Icon = meta.icon;
    const compromised = campaign.targets.filter(t => t.status === 'clicked').length;

    return (
        <div className={`bg-hacker-surface border ${sMeta.border}/40 hover:border-opacity-100 rounded-lg p-5 relative overflow-hidden group transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,0,0,0.6)] flex flex-col gap-4`}>
            {/* Status bar at top */}
            <div className={`absolute top-0 left-0 w-full h-1 ${sMeta.color.replace('text-', 'bg-')}`} />

            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border ${meta.border}/40 bg-black/30`}>
                        <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>
                    <div>
                        <p className="text-white font-bold text-sm font-mono leading-tight truncate max-w-[180px]">{campaign.name}</p>
                        <p className={`text-xs font-mono ${meta.color} opacity-70`}>{meta.label}</p>
                    </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded border ${sMeta.color} ${sMeta.bg} ${sMeta.border}`}>
                    {campaign.status.toUpperCase()}
                </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono text-hacker-muted">
                {[
                    { label: 'TARGETS', val: campaign.targets.length, valClass: 'text-white' },
                    { label: 'PHISHED', val: compromised, valClass: compromised ? 'text-hacker-red' : 'text-hacker-muted' },
                    { label: 'CREATED', val: new Date(campaign.created_at).toLocaleDateString(), valClass: 'text-hacker-text' },
                ].map(r => (
                    <div key={r.label} className="flex justify-between border-b border-hacker-border/20 pb-1">
                        <span>{r.label}</span>
                        <span className={r.valClass}>{r.val}</span>
                    </div>
                ))}
            </div>

            {/* Progress bar for targets */}
            {campaign.targets.length > 0 && (
                <div>
                    <div className="flex justify-between text-[9px] font-mono text-hacker-muted mb-1">
                        <span>COMPROMISE RATE</span>
                        <span>{Math.round((compromised / campaign.targets.length) * 100)}%</span>
                    </div>
                    <div className="w-full bg-hacker-border/20 rounded-full h-1">
                        <div className="bg-hacker-red h-1 rounded-full transition-all duration-700"
                            style={{ width: `${(compromised / campaign.targets.length) * 100}%` }} />
                    </div>
                </div>
            )}

            <div className="flex gap-2 mt-auto">
                <button onClick={onView}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-hacker-border/50 text-hacker-muted rounded text-xs font-mono hover:text-white hover:border-hacker-text transition-all`}>
                    <Eye className="w-3.5 h-3.5" /> VIEW DETAILS
                </button>
                {campaign.status === 'draft' && (
                    <button onClick={() => onStatusChange('active')}
                        className="flex items-center gap-1.5 px-3 py-2 border border-hacker-green text-hacker-green rounded text-xs font-mono hover:bg-hacker-green/10 transition-all font-bold">
                        <Play className="w-3.5 h-3.5" /> LAUNCH
                    </button>
                )}
                {campaign.status === 'active' && (
                    <button onClick={() => onStatusChange('draft')}
                        className="flex items-center gap-1.5 px-3 py-2 border border-yellow-500 text-yellow-400 rounded text-xs font-mono hover:bg-yellow-900/10 transition-all font-bold">
                        <Pause className="w-3.5 h-3.5" /> SUSPEND
                    </button>
                )}
            </div>
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function Campaigns() {
    const [authed, setAuthed] = useState(false);
    const [checking, setChecking] = useState(true);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [allTargets, setAllTargets] = useState<Target[]>([]);
    const [loading, setLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'all' | string>('all');
    const [moduleFilter, setModuleFilter] = useState<'all' | string>('all');
    const [search, setSearch] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [detail, setDetail] = useState<Campaign | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [cr, tr] = await Promise.all([
                fetch(`${API}/campaigns/`, { headers: authH() }),
                fetch(`${API}/targets/`, { headers: authH() }),
            ]);
            if (cr.ok) setCampaigns(await cr.json());
            if (tr.ok) setAllTargets(await tr.json());
        } catch (_) { }
        finally { setLoading(false); }
    }, []);

    // Auth check on mount
    useEffect(() => {
        const t = getToken();
        if (t) {
            fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${t}` } })
                .then(r => { if (r.ok) { setAuthed(true); fetchData(); } })
                .catch(() => { })
                .finally(() => setChecking(false));
        } else { setChecking(false); }
    }, []);

    const handleLogin = () => { setAuthed(true); fetchData(); };

    const updateStatus = async (campaign: Campaign, status: string) => {
        try {
            const res = await fetch(`${API}/campaigns/${campaign.id}`, {
                method: 'PATCH', headers: authH(), body: JSON.stringify({ status }),
            });
            if (res.ok) {
                const updated = await res.json();
                setCampaigns(prev => prev.map(c => c.id === updated.id ? updated : c));
                if (detail?.id === updated.id) setDetail(updated);
            }
        } catch (_) { }
    };

    const handleCampaignUpdate = (updated: Campaign) => {
        setCampaigns(prev => prev.map(c => c.id === updated.id ? updated : c));
        setDetail(updated);
    };

    const filtered = campaigns.filter(c =>
        (statusFilter === 'all' || c.status === statusFilter) &&
        (moduleFilter === 'all' || c.module_type === moduleFilter) &&
        c.name.toLowerCase().includes(search.toLowerCase())
    );

    // Stats
    const stats = {
        total: campaigns.length,
        active: campaigns.filter(c => c.status === 'active').length,
        totalTargets: campaigns.reduce((s, c) => s + c.targets.length, 0),
        phished: campaigns.reduce((s, c) => s + c.targets.filter(t => t.status === 'clicked').length, 0),
    };

    if (checking) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-hacker-green animate-spin" /></div>;

    return (
        <div className="space-y-6 animate-fade-in text-hacker-text">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        <Cpu className="w-8 h-8 text-hacker-red" /> TACTICAL_CAMPAIGNS
                    </h2>
                    <p className="text-hacker-muted mt-1 text-sm">Deploy, monitor, and manage phishing simulation operations.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchData} disabled={loading}
                        className="p-2 border border-hacker-border text-hacker-muted rounded hover:text-white transition-all">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    {authed && (
                        <button onClick={() => setShowCreate(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-hacker-surface hover:bg-hacker-surface_hover border border-hacker-red rounded text-hacker-red text-sm font-mono font-bold shadow-[0_0_10px_rgba(255,0,60,0.2)] hover:shadow-[0_0_20px_rgba(255,0,60,0.5)] transition-all">
                            <Plus className="w-4 h-4" /> NEW OPERATION
                        </button>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'TOTAL OPS', val: stats.total, color: 'text-white', icon: Shield },
                    { label: 'ACTIVE', val: stats.active, color: 'text-hacker-green', icon: Play },
                    { label: 'TOTAL TARGETS', val: stats.totalTargets, color: 'text-blue-400', icon: Target },
                    { label: 'PHISHED', val: stats.phished, color: 'text-hacker-red', icon: AlertTriangle },
                ].map(s => (
                    <div key={s.label} className="bg-hacker-surface border border-hacker-border rounded p-4 flex items-center gap-3">
                        <s.icon className={`w-8 h-8 ${s.color} opacity-70`} />
                        <div>
                            <p className={`text-2xl font-bold font-mono ${s.color}`}>{s.val}</p>
                            <p className="text-hacker-muted text-[10px] font-mono">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-hacker-muted" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search operations..."
                        className="w-full bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm pl-9 pr-4 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green">
                    <option value="all">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                </select>
                <select value={moduleFilter} onChange={e => setModuleFilter(e.target.value)}
                    className="bg-hacker-surface border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green">
                    <option value="all">All Modules</option>
                    <option value="qr_phishing">QR Phishing</option>
                    <option value="email_link">Email Link</option>
                    <option value="usb_drop">USB Drop</option>
                </select>
                <span className="text-hacker-muted text-xs font-mono ml-auto">{filtered.length} operation{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Campaign Grid */}
            {loading && campaigns.length === 0 ? (
                <div className="flex items-center justify-center h-40">
                    <Loader2 className="w-8 h-8 text-hacker-green animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 text-hacker-muted font-mono">
                    <Shield className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-lg">No operations found.</p>
                    <p className="text-sm mt-1">Create a new operation to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map(c => (
                        <CampaignCard
                            key={c.id}
                            campaign={c}
                            onView={() => setDetail(c)}
                            onStatusChange={s => updateStatus(c, s)}
                        />
                    ))}
                </div>
            )}

            {/* Modals */}
            {!authed && <LoginModal onLogin={handleLogin} />}
            {showCreate && (
                <CreateCampaignModal
                    onClose={() => setShowCreate(false)}
                    onCreate={c => { setCampaigns(prev => [c, ...prev]); setShowCreate(false); }}
                />
            )}
            {detail && (
                <CampaignDetail
                    campaign={detail}
                    allTargets={allTargets}
                    onClose={() => setDetail(null)}
                    onUpdate={handleCampaignUpdate}
                />
            )}
        </div>
    );
}
