import { useState, useEffect } from 'react';
import {
    Usb, Mail, QrCode, HardDrive, AlertTriangle, Download,
    Folder, CheckCircle2, X, ChevronRight, Loader2, FileCode2,
    FileText, Shield, LogIn
} from 'lucide-react';

const API = 'http://localhost:8000/api/v1';

// ─── Types ─────────────────────────────────────────────────────────────────
interface Campaign { id: string; name: string; module_type: string; status: string; targets: { target_id: string; unique_token: string }[] }
interface Target { id: string; email: string; full_name: string; department: string }
interface PayloadDef {
    id: string; name: string; type: string; description: string;
    danger: 'LOW' | 'MEDIUM' | 'HIGH'; icon: React.ElementType; color: string;
    borderColor: string; endpoint: (c: string, t: string) => string;
}

const PAYLOAD_LIBRARY: PayloadDef[] = [
    {
        id: 'usb-html', name: 'USB Decoy – HTML Loader', type: 'usb_drop', danger: 'HIGH',
        description: 'An HTML file disguised as a secure document. Opens in any browser and silently tracks the target. Drop onto USB drives and place in target area.',
        icon: Usb, color: 'text-hacker-red', borderColor: 'border-hacker-red',
        endpoint: (c, t) => `${API}/modules/usb/generate/${c}/${t}?payload_type=html`,
    },
    {
        id: 'usb-bat', name: 'USB Decoy – Batch Script', type: 'usb_drop', danger: 'HIGH',
        description: 'Windows .bat file that silently opens the default browser to the tracking URL. Auto-closes with no prompts.',
        icon: FileCode2, color: 'text-orange-400', borderColor: 'border-orange-400',
        endpoint: (c, t) => `${API}/modules/usb/generate/${c}/${t}?payload_type=bat`,
    },
    {
        id: 'email-html', name: 'Phishing Email – HTML Template', type: 'email_link', danger: 'MEDIUM',
        description: 'Fully-styled HTML phishing email with a tracked CTA button. Drop into any email client or mass-mail platform.',
        icon: Mail, color: 'text-blue-400', borderColor: 'border-blue-400',
        endpoint: (c, t) => `${API}/modules/email/generate/${c}/${t}?format=html`,
    },
    {
        id: 'email-link', name: 'Phishing Email – Tracking Link', type: 'email_link', danger: 'LOW',
        description: 'Plain text file containing the unique tracking URL. Paste into any email body, SMS, or messaging platform.',
        icon: FileText, color: 'text-cyan-400', borderColor: 'border-cyan-400',
        endpoint: (c, t) => `${API}/modules/email/generate/${c}/${t}?format=link`,
    },
    {
        id: 'qr-png', name: 'QR Phishing – Styled QR Code', type: 'qr_phishing', danger: 'HIGH',
        description: 'High-resolution styled QR code PNG embedding the target tracking URL. Print, place physically, or embed in emails/documents.',
        icon: QrCode, color: 'text-hacker-green', borderColor: 'border-hacker-green',
        endpoint: (c, t) => `${API}/modules/qr/generate/${c}/${t}`,
    },
];

const DOWNLOAD_LOCATIONS = [
    { label: 'USB Drive', icon: Usb, desc: 'Save directly to connected USB drive', recommended: true },
    { label: 'Local Folder', icon: Folder, desc: 'Save to your local downloads folder', recommended: false },
    { label: 'Shared Drive', icon: HardDrive, desc: 'Save to a network or shared location', recommended: false },
];

// ─── Login Modal ────────────────────────────────────────────────────────────
function LoginModal({ onLogin }: { onLogin: (token: string) => void }) {
    const [email, setEmail] = useState('admin_test@rakhack.local');
    const [pass, setPass] = useState('SuperSecretPassword123!');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        setLoading(true); setError('');
        try {
            const fd = new FormData();
            fd.append('username', email);
            fd.append('password', pass);
            const res = await fetch(`${API}/auth/login`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Login failed');
            localStorage.setItem('rakhack_token', data.access_token);
            onLogin(data.access_token);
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
                    <p className="text-hacker-muted text-xs font-mono">Authentication required to access payload generator.</p>
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">EMAIL</label>
                        <input value={email} onChange={e => setEmail(e.target.value)}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                    </div>
                    <div>
                        <label className="block text-hacker-muted text-xs font-mono mb-1">PASSWORD</label>
                        <input type="password" value={pass} onChange={e => setPass(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleLogin()}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green transition-colors" />
                    </div>
                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}
                    <button onClick={handleLogin} disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded font-mono font-bold hover:bg-hacker-green/20 transition-all disabled:opacity-50">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                        {loading ? 'AUTHENTICATING...' : 'AUTHENTICATE'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Campaign+Target Selector (inside dialog) ───────────────────────────────
function CampaignTargetSelector({
    payload, token, onSelect, onClose,
}: {
    payload: PayloadDef; token: string;
    onSelect: (campaignId: string, targetId: string) => void;
    onClose: () => void;
}) {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [targets, setTargets] = useState<Target[]>([]);
    const [selCampaign, setSelCampaign] = useState('');
    const [selTarget, setSelTarget] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const authH = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [cr, tr] = await Promise.all([
                    fetch(`${API}/campaigns/`, { headers: authH }),
                    fetch(`${API}/targets/`, { headers: authH }),
                ]);
                if (!cr.ok || !tr.ok) throw new Error('Failed to load campaigns or targets');
                const cs: Campaign[] = await cr.json();
                const ts: Target[] = await tr.json();
                // Filter campaigns that match the payload type
                const filtered = cs.filter(c => c.module_type === payload.type);
                setCampaigns(filtered);
                setTargets(ts);
            } catch (e: any) { setError(e.message); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    // Get targets that are enrolled in the selected campaign
    const enrolledTargetIds = campaigns.find(c => c.id === selCampaign)?.targets.map(t => t.target_id) || [];
    const availableTargets = targets.filter(t => enrolledTargetIds.includes(t.id));

    // Create campaign+add target flow
    const [creating, setCreating] = useState(false);
    const [newCampName, setNewCampName] = useState('');

    const createCampaignAndEnroll = async (targetId: string) => {
        setCreating(true);
        try {
            // create campaign
            const cr = await fetch(`${API}/campaigns/`, {
                method: 'POST', headers: { ...authH, 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newCampName || `Quick ${payload.type} Campaign`, module_type: payload.type }),
            });
            if (!cr.ok) throw new Error('Failed to create campaign');
            const newCamp: Campaign = await cr.json();
            // enroll target
            const er = await fetch(`${API}/campaigns/${newCamp.id}/targets?target_id=${targetId}`, {
                method: 'POST', headers: authH,
            });
            if (!er.ok) throw new Error('Failed to enroll target');
            onSelect(newCamp.id, targetId);
        } catch (e: any) { setError(e.message); setCreating(false); }
    };

    return (
        <div className="p-5 space-y-4">
            {loading ? (
                <div className="flex flex-col items-center gap-3 py-8">
                    <Loader2 className={`w-8 h-8 ${payload.color} animate-spin`} />
                    <span className="text-hacker-muted text-sm font-mono">Loading campaigns & targets...</span>
                </div>
            ) : error ? (
                <div className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-3">
                    ERROR: {error}
                </div>
            ) : (
                <>
                    {/* Always show all targets and allow quick campaign creation */}
                    {campaigns.length > 0 ? (
                        <>
                            <div>
                                <label className="block text-hacker-muted text-xs font-mono mb-2">SELECT CAMPAIGN ({payload.type})</label>
                                <select value={selCampaign} onChange={e => { setSelCampaign(e.target.value); setSelTarget(''); }}
                                    className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green">
                                    <option value="">-- Select a campaign --</option>
                                    {campaigns.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({c.targets.length} targets)</option>
                                    ))}
                                </select>
                            </div>
                            {selCampaign && (
                                <div>
                                    <label className="block text-hacker-muted text-xs font-mono mb-2">SELECT TARGET</label>
                                    {availableTargets.length === 0 ? (
                                        <p className="text-yellow-400 text-xs font-mono">No targets enrolled in this campaign yet.</p>
                                    ) : (
                                        <select value={selTarget} onChange={e => setSelTarget(e.target.value)}
                                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green">
                                            <option value="">-- Select a target --</option>
                                            {availableTargets.map(t => (
                                                <option key={t.id} value={t.id}>{t.full_name} ({t.email})</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            )}
                        </>
                    ) : null}

                    {/* Quick-create campaign section */}
                    <div className="border border-hacker-border/40 rounded p-3 space-y-3">
                        <p className="text-hacker-muted text-xs font-mono">
                            {campaigns.length === 0 ? '⚡ No matching campaigns found. Create one instantly:' : '⚡ Or create a new campaign:'}
                        </p>
                        <input
                            value={newCampName}
                            onChange={e => setNewCampName(e.target.value)}
                            placeholder={`e.g. Quick ${payload.type} Run`}
                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-xs px-3 py-1.5 rounded focus:outline-none focus:border-hacker-green" />
                        <div>
                            <label className="block text-hacker-muted text-xs font-mono mb-1">SELECT TARGET TO ENROLL</label>
                            <select id="quick-target" className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-xs px-3 py-1.5 rounded focus:outline-none focus:border-hacker-green">
                                <option value="">-- Pick a target --</option>
                                {targets.map(t => (
                                    <option key={t.id} value={t.id}>{t.full_name} ({t.email})</option>
                                ))}
                            </select>
                        </div>
                        <button
                            disabled={creating}
                            onClick={() => {
                                const el = document.getElementById('quick-target') as HTMLSelectElement;
                                if (el?.value) createCampaignAndEnroll(el.value);
                                else setError('Please select a target first');
                            }}
                            className={`w-full flex items-center justify-center gap-2 px-3 py-2 border ${payload.borderColor} ${payload.color} rounded text-xs font-mono font-bold hover:bg-black/30 transition-all disabled:opacity-50`}>
                            {creating ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                            {creating ? 'CREATING CAMPAIGN...' : 'CREATE & GENERATE'}
                        </button>
                    </div>

                    {error && <p className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</p>}

                    <div className="flex gap-3 pt-1">
                        <button onClick={onClose} className="flex-1 px-4 py-2 border border-hacker-border text-hacker-muted rounded text-sm hover:text-white transition-all font-mono">CANCEL</button>
                        <button
                            disabled={!selCampaign || !selTarget}
                            onClick={() => onSelect(selCampaign, selTarget)}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-hacker-surface_hover border ${payload.borderColor} ${payload.color} rounded text-sm font-mono font-bold disabled:opacity-30 transition-all`}>
                            <ChevronRight className="w-4 h-4" />
                            NEXT: DOWNLOAD LOCATION
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

// ─── Download Dialog (full flow) ────────────────────────────────────────────
function DownloadDialog({ payload, token, onClose }: { payload: PayloadDef; token: string; onClose: () => void }) {
    const [step, setStep] = useState<'select' | 'location' | 'downloading' | 'done'>('select');
    const [campaignId, setCampaignId] = useState('');
    const [targetId, setTargetId] = useState('');
    const [locIdx, setLocIdx] = useState(0);
    const [error, setError] = useState('');

    const handleSelect = (cId: string, tId: string) => {
        setCampaignId(cId); setTargetId(tId); setStep('location');
    };

    const handleDownload = async () => {
        setStep('downloading');
        setError('');
        try {
            const url = payload.endpoint(campaignId, targetId);
            const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt);
            }
            const blob = await res.blob();
            const disposition = res.headers.get('Content-Disposition') || '';
            const fnMatch = disposition.match(/filename=([^;]+)/);
            const filename = fnMatch ? fnMatch[1].trim() : `payload_${payload.id}`;
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl; a.download = filename;
            document.body.appendChild(a); a.click();
            setTimeout(() => { document.body.removeChild(a); window.URL.revokeObjectURL(blobUrl); }, 100);
            setStep('done');
        } catch (e: any) {
            setError(e.message || 'Download failed');
            setStep('location');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`bg-hacker-surface border ${payload.borderColor} rounded-lg w-full max-w-lg shadow-[0_0_40px_rgba(0,0,0,0.8)]`}>
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-hacker-border">
                    <div className="flex items-center gap-3">
                        <payload.icon className={`w-6 h-6 ${payload.color}`} />
                        <div>
                            <p className="text-white font-bold text-sm font-mono">{payload.name}</p>
                            <div className="flex items-center gap-3 mt-0.5">
                                {['SELECT', 'LOCATION', 'DOWNLOAD'].map((s, i) => {
                                    const stepMap: Record<string, number> = { select: 0, location: 1, downloading: 2, done: 2 };
                                    const cur = stepMap[step];
                                    return (
                                        <span key={s} className={`text-[10px] font-mono ${i <= cur ? payload.color : 'text-hacker-muted'}`}>
                                            {i <= cur ? '●' : '○'} {s}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-hacker-muted hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                </div>

                {step === 'select' && (
                    <CampaignTargetSelector payload={payload} token={token} onSelect={handleSelect} onClose={onClose} />
                )}

                {step === 'location' && (
                    <div className="p-5 space-y-4">
                        <div className="flex items-center gap-2 text-yellow-400 text-xs font-mono bg-yellow-900/10 border border-yellow-700/40 rounded p-3">
                            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                            <span>Confirm download location before proceeding.</span>
                        </div>
                        <p className="text-hacker-muted text-sm">Where would you like to save this payload?</p>
                        <div className="space-y-2">
                            {DOWNLOAD_LOCATIONS.map((loc, i) => (
                                <button key={loc.label} onClick={() => setLocIdx(i)}
                                    className={`w-full flex items-center gap-3 p-3 rounded border text-left transition-all ${locIdx === i
                                        ? `${payload.borderColor} bg-hacker-surface_hover text-white`
                                        : 'border-hacker-border text-hacker-muted hover:text-hacker-text'}`}>
                                    <loc.icon className={`w-5 h-5 flex-shrink-0 ${locIdx === i ? payload.color : 'text-hacker-muted'}`} />
                                    <div className="flex-1">
                                        <div className="text-sm font-mono font-bold flex items-center gap-2">
                                            {loc.label}
                                            {loc.recommended && <span className="text-[10px] bg-hacker-green/20 text-hacker-green border border-hacker-green px-1 rounded">RECOMMENDED</span>}
                                        </div>
                                        <div className="text-xs text-hacker-muted mt-0.5">{loc.desc}</div>
                                    </div>
                                    <ChevronRight className={`w-4 h-4 ${locIdx === i ? payload.color : 'invisible'}`} />
                                </button>
                            ))}
                        </div>
                        {error && <div className="text-hacker-red text-xs font-mono bg-hacker-red/10 border border-hacker-red/30 rounded p-2">ERROR: {error}</div>}
                        <div className="flex gap-3 pt-1">
                            <button onClick={() => setStep('select')} className="flex-1 px-4 py-2 border border-hacker-border text-hacker-muted rounded text-sm hover:text-white transition-all font-mono">← BACK</button>
                            <button onClick={handleDownload}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 border ${payload.borderColor} ${payload.color} rounded text-sm font-mono font-bold hover:bg-black/30 transition-all`}>
                                <Download className="w-4 h-4" /> DOWNLOAD TO {DOWNLOAD_LOCATIONS[locIdx].label.toUpperCase()}
                            </button>
                        </div>
                    </div>
                )}

                {step === 'downloading' && (
                    <div className="p-10 flex flex-col items-center gap-4 text-center">
                        <Loader2 className={`w-12 h-12 ${payload.color} animate-spin`} />
                        <p className="text-white font-mono font-bold">GENERATING PAYLOAD...</p>
                        <p className="text-hacker-muted text-sm font-mono">Embedding tracking token. Preparing file download.</p>
                    </div>
                )}

                {step === 'done' && (
                    <div className="p-10 flex flex-col items-center gap-4 text-center">
                        <CheckCircle2 className="w-12 h-12 text-hacker-green" />
                        <p className="text-white font-mono font-bold">PAYLOAD READY</p>
                        <p className="text-hacker-muted text-sm font-mono">
                            File saved to your {DOWNLOAD_LOCATIONS[locIdx].label}.<br />
                            Tracking is active — this payload is tied to the target's unique token.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setStep('select')}
                                className="px-4 py-2 bg-hacker-surface_hover border border-hacker-border text-hacker-muted rounded font-mono text-sm hover:text-white transition-all">
                                GENERATE ANOTHER
                            </button>
                            <button onClick={onClose}
                                className="px-6 py-2 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded font-mono text-sm hover:bg-hacker-green/20 transition-all">
                                CLOSE
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Payload Card ───────────────────────────────────────────────────────────
function PayloadCard({ payload, onGenerate }: { payload: PayloadDef; onGenerate: (p: PayloadDef) => void }) {
    const dangerColor = payload.danger === 'HIGH' ? 'text-hacker-red border-hacker-red bg-hacker-red/10'
        : payload.danger === 'MEDIUM' ? 'text-yellow-400 border-yellow-400 bg-yellow-900/20'
            : 'text-blue-400 border-blue-400 bg-blue-900/20';
    const typeLabel: Record<string, string> = { usb_drop: 'USB DROP', email_link: 'EMAIL LINK', qr_phishing: 'QR PHISHING' };

    return (
        <div className={`bg-hacker-surface border ${payload.borderColor}/30 hover:border-opacity-100 rounded-lg p-5 flex flex-col gap-4 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,0,0,0.5)] relative overflow-hidden`}>
            <div className={`absolute top-0 left-0 w-full h-0.5 ${payload.color.replace('text-', 'bg-')}`} />
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border ${payload.borderColor}/40 bg-black/30`}>
                        <payload.icon className={`w-6 h-6 ${payload.color}`} />
                    </div>
                    <div>
                        <p className="text-white font-bold text-sm font-mono leading-tight">{payload.name}</p>
                        <p className={`text-xs font-mono mt-0.5 ${payload.color} opacity-70`}>{typeLabel[payload.type]}</p>
                    </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded border ${dangerColor}`}>{payload.danger}</span>
            </div>
            <p className="text-hacker-muted text-xs leading-relaxed flex-1">{payload.description}</p>
            <button onClick={() => onGenerate(payload)}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 border ${payload.borderColor}/50 ${payload.color} rounded text-xs font-mono font-bold hover:bg-black/30 hover:border-opacity-100 transition-all`}>
                <Download className="w-4 h-4" /> GENERATE &amp; DOWNLOAD
            </button>
        </div>
    );
}

// ─── Main Page ──────────────────────────────────────────────────────────────
export default function Payloads() {
    const [token, setToken] = useState<string | null>(null);
    const [typeFilter, setTypeFilter] = useState<'all' | string>('all');
    const [activePayload, setActivePayload] = useState<PayloadDef | null>(null);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem('rakhack_token');
        if (saved) {
            // quick verify
            fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${saved}` } })
                .then(r => { if (r.ok) setToken(saved); else localStorage.removeItem('rakhack_token'); })
                .catch(() => { })
                .finally(() => setChecking(false));
        } else { setChecking(false); }
    }, []);

    const logout = () => { localStorage.removeItem('rakhack_token'); setToken(null); };

    const filters = [
        { label: 'ALL', value: 'all' },
        { label: 'USB DROP', value: 'usb_drop' },
        { label: 'EMAIL LINK', value: 'email_link' },
        { label: 'QR PHISHING', value: 'qr_phishing' },
    ];
    const filtered = typeFilter === 'all' ? PAYLOAD_LIBRARY : PAYLOAD_LIBRARY.filter(p => p.type === typeFilter);

    if (checking) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-hacker-green animate-spin" />
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in text-hacker-text">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        <Shield className="w-8 h-8 text-hacker-red" /> PAYLOAD_GENERATOR
                    </h2>
                    <p className="text-hacker-muted mt-1 text-sm">Generate authorized simulation payloads. Each payload embeds a unique tracking token.</p>
                </div>
                {token ? (
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-xs font-mono text-hacker-green border border-hacker-green/30 bg-hacker-green/5 px-3 py-2 rounded">
                            <CheckCircle2 className="w-4 h-4" /> AUTHENTICATED
                        </div>
                        <button onClick={logout} className="text-hacker-muted text-xs font-mono hover:text-white transition-colors">LOGOUT</button>
                    </div>
                ) : (
                    <button onClick={() => setActivePayload(null)}
                        className="flex items-center gap-2 text-xs font-mono text-yellow-400 border border-yellow-600/40 bg-yellow-900/10 px-3 py-2 rounded">
                        <LogIn className="w-4 h-4" /> NOT AUTHENTICATED
                    </button>
                )}
            </div>

            {/* Warning */}
            <div className="flex items-center gap-3 p-4 bg-yellow-900/10 border border-yellow-700/40 rounded text-yellow-400 text-sm font-mono">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-pulse" />
                <span><strong>OPERATOR REMINDER:</strong> Authorized lab use only. Each payload is tracking-token-bound to a specific target. Unauthorized use is a violation of law.</span>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 font-mono text-xs flex-wrap">
                {filters.map(f => (
                    <button key={f.value} onClick={() => setTypeFilter(f.value)}
                        className={`px-4 py-2 rounded border transition-all ${typeFilter === f.value
                            ? 'border-hacker-green text-hacker-green bg-hacker-green/10'
                            : 'border-hacker-border text-hacker-muted hover:text-white'}`}>
                        {f.label}
                    </button>
                ))}
                <span className="ml-auto text-hacker-muted self-center">{filtered.length} payload type{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Payload Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(payload => (
                    <PayloadCard key={payload.id} payload={payload} onGenerate={p => {
                        if (!token) { setActivePayload(null); return; }
                        setActivePayload(p);
                    }} />
                ))}
            </div>

            {/* Info row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { icon: Usb, label: 'USB Payloads', desc: 'HTML/BAT files auto-track when opened. Drop on USB drives in target zones.', color: 'text-hacker-red' },
                    { icon: Mail, label: 'Email Templates', desc: 'HTML email template with tracked CTA button. Works with any email client.', color: 'text-blue-400' },
                    { icon: QrCode, label: 'QR Codes', desc: 'Print or embed QR PNG. Scanning fires tracking and redirects to awareness page.', color: 'text-hacker-green' },
                ].map(c => (
                    <div key={c.label} className="bg-hacker-surface/50 border border-hacker-border rounded p-4 flex gap-3">
                        <c.icon className={`w-5 h-5 ${c.color} flex-shrink-0 mt-0.5`} />
                        <div><p className="text-white text-xs font-mono font-bold mb-1">{c.label}</p><p className="text-hacker-muted text-xs leading-relaxed">{c.desc}</p></div>
                    </div>
                ))}
            </div>

            {/* Login Modal (if not authenticated) */}
            {!token && <LoginModal onLogin={t => setToken(t)} />}

            {/* Download Dialog */}
            {token && activePayload && (
                <DownloadDialog payload={activePayload} token={token} onClose={() => setActivePayload(null)} />
            )}
        </div>
    );
}
