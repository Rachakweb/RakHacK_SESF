import { useState } from 'react';
import { Settings as SettingsIcon, Target, Plus, RefreshCw, Server, Shield, Mail } from 'lucide-react';

export default function Settings() {
    const [activeTab, setActiveTab] = useState<'general' | 'targets'>('targets');

    // Target Management Form State
    const [form, setForm] = useState({ email: '', full_name: '', department: '', phone_number: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const departments = ['Engineering', 'HR', 'Finance', 'Operations', 'Executive', 'Marketing', 'Sales', 'Legal'];

    const handleAddTarget = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!form.email || !form.full_name || !form.department) {
            setError('Email, full name, and department are required.');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token') || '';
            const res = await fetch('http://localhost:8000/api/v1/targets/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.detail || 'Failed to create target');
            }

            setSuccess(`Target ${data.full_name} (${data.email}) added successfully!`);
            setForm({ email: '', full_name: '', department: '', phone_number: '' }); // Reset form
        } catch (err: any) {
            setError(err.message || 'An error occurred while adding the target.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in text-hacker-text max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        <SettingsIcon className="w-8 h-8 text-hacker-green" />
                        SYSTEM_SETTINGS
                    </h2>
                    <p className="text-hacker-muted mt-1 text-sm">Configure framework parameters and manage global entities.</p>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Settings Sidebar nav */}
                <div className="md:w-64 flex-shrink-0 space-y-2 font-mono">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${activeTab === 'general'
                                ? 'bg-hacker-surface border-l-2 border-hacker-green text-hacker-green'
                                : 'text-hacker-muted hover:bg-hacker-surface_hover'
                            }`}
                    >
                        <Server className="w-5 h-5" />
                        GENERAL
                    </button>
                    <button
                        onClick={() => setActiveTab('targets')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${activeTab === 'targets'
                                ? 'bg-hacker-surface border-l-2 border-hacker-green text-hacker-green'
                                : 'text-hacker-muted hover:bg-hacker-surface_hover'
                            }`}
                    >
                        <Target className="w-5 h-5" />
                        TARGETS
                    </button>
                    <button disabled className="w-full flex items-center gap-3 px-4 py-3 rounded text-left text-hacker-muted opacity-50 cursor-not-allowed">
                        <Shield className="w-5 h-5" />
                        SECURITY (WIP)
                    </button>
                    <button disabled className="w-full flex items-center gap-3 px-4 py-3 rounded text-left text-hacker-muted opacity-50 cursor-not-allowed">
                        <Mail className="w-5 h-5" />
                        SMTP (WIP)
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 min-h-[500px]">
                    {activeTab === 'general' && (
                        <div className="bg-hacker-surface border border-hacker-border rounded p-6">
                            <h3 className="text-xl font-mono text-white mb-4 border-b border-hacker-border/50 pb-2">GENERAL_CONFIG</h3>
                            <p className="text-hacker-muted text-sm font-mono mb-4">Framework global variables and operational modes.</p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-hacker-muted text-xs font-mono mb-1">TRACKING DOMAIN</label>
                                    <input type="text" disabled defaultValue="http://localhost:8000" className="w-full bg-black/50 border border-hacker-border text-hacker-muted font-mono text-sm px-3 py-2 rounded cursor-not-allowed" />
                                    <p className="text-[10px] text-hacker-muted mt-1 font-mono">Base URL used for payload pingbacks.</p>
                                </div>
                                <div className="flex items-center gap-3 p-3 border border-hacker-green/30 bg-hacker-green/5 rounded">
                                    <div className="w-10 h-6 bg-hacker-green rounded-full relative">
                                        <div className="absolute right-1 top-1 bg-black w-4 h-4 rounded-full"></div>
                                    </div>
                                    <div>
                                        <p className="text-white font-mono text-sm">LAB MODE: ENABLED</p>
                                        <p className="text-[10px] text-hacker-green font-mono">Strict ethical safeguards are currently active.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'targets' && (
                        <div className="bg-hacker-surface border border-hacker-border rounded p-6 shadow-[0_0_20px_rgba(0,255,65,0.05)]">
                            <h3 className="text-xl font-mono text-white mb-4 border-b border-hacker-border/50 pb-2 flex items-center gap-2">
                                <Target className="w-5 h-5 text-hacker-green" />
                                ADD_NEW_TARGET
                            </h3>
                            <p className="text-hacker-muted text-sm font-mono mb-6">Enroll targets into the global registry. Targets added here will instantly appear in the Targets portal for campaign selection.</p>

                            <form onSubmit={handleAddTarget} className="space-y-4 max-w-md">
                                {[
                                    { key: 'email', label: 'EMAIL ADDRESS *', placeholder: 'target@company.local', type: 'email' },
                                    { key: 'full_name', label: 'FULL NAME *', placeholder: 'John Doe', type: 'text' },
                                    { key: 'phone_number', label: 'PHONE NUMBER (OPTIONAL)', placeholder: '+1-555-555-5555', type: 'text' },
                                ].map(field => (
                                    <div key={field.key}>
                                        <label className="block text-hacker-muted text-xs font-mono mb-1">{field.label}</label>
                                        <input
                                            type={field.type}
                                            value={(form as any)[field.key]}
                                            onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                                            placeholder={field.placeholder}
                                            required={field.key !== 'phone_number'}
                                            className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green focus:shadow-[0_0_10px_rgba(0,255,65,0.2)] transition-all"
                                        />
                                    </div>
                                ))}

                                <div>
                                    <label className="block text-hacker-muted text-xs font-mono mb-1">DEPARTMENT *</label>
                                    <select
                                        value={form.department}
                                        onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                                        required
                                        className="w-full bg-black border border-hacker-border text-hacker-text font-mono text-sm px-3 py-2 rounded focus:outline-none focus:border-hacker-green focus:shadow-[0_0_10px_rgba(0,255,65,0.2)] transition-all"
                                    >
                                        <option value="" disabled>Select department...</option>
                                        {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>

                                {error && (
                                    <div className="bg-hacker-red/10 border left-l-4 border-l-hacker-red border-y-0 border-r-0 rounded-r p-3">
                                        <p className="text-hacker-red text-xs font-mono font-bold">ERROR: {error}</p>
                                    </div>
                                )}

                                {success && (
                                    <div className="bg-hacker-green/10 border-l-4 border-hacker-green border-y-0 border-r-0 rounded-r p-3">
                                        <p className="text-hacker-green text-xs font-mono font-bold">SUCCESS: {success}</p>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-hacker-border/30">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-hacker-green/10 border border-hacker-green text-hacker-green rounded text-sm font-mono font-bold hover:bg-hacker-green/20 hover:shadow-[0_0_15px_rgba(0,255,65,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                        {loading ? 'PROCESSING...' : 'INITIALIZE TARGET'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
