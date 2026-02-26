
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, PieChart, Pie, Cell
} from 'recharts';
import { Shield, Target, Users, AlertTriangle, Terminal } from 'lucide-react';

const OVERVIEW_METRICS = [
    { title: "Active Campaigns", value: "3", icon: Shield, color: "text-hacker-green" },
    { title: "Total Targets", value: "156", icon: Users, color: "text-blue-400" },
    { title: "Compromised", value: "24", icon: AlertTriangle, color: "text-hacker-red" },
    { title: "Avg Risk Score", value: "82.5", icon: Target, color: "text-yellow-400" },
];

const ENGAGEMENT_DATA = [
    { name: '08:00', sent: 10, clicks: 0, credentials: 0 },
    { name: '10:00', sent: 50, clicks: 5, credentials: 1 },
    { name: '12:00', sent: 120, clicks: 15, credentials: 3 },
    { name: '14:00', sent: 156, clicks: 35, credentials: 10 },
    { name: '16:00', sent: 156, clicks: 42, credentials: 12 },
    { name: '18:00', sent: 156, clicks: 45, credentials: 13 },
];

const MODULE_DIST = [
    { name: 'QR Phishing', value: 35 },
    { name: 'USB Drops', value: 15 },
    { name: 'Email Links', value: 50 },
];
const COLORS = ['#00ff41', '#ff003c', '#0070f3'];

const RECENT_ACTIVITY = [
    { time: "14:22:01", event: "Target [jsmith] clicked QR link", module: "QR" },
    { time: "14:15:33", event: "Target [mdo] submitted fake credentials", module: "USB" },
    { time: "13:50:12", event: "Campaign [Q4 Training] launched", module: "SYS" },
    { time: "13:45:00", event: "Admin generated 50 USB bat payloads", module: "SYS" },
    { time: "12:10:05", event: "Target [sconnor] blocked tracking pixel", module: "EML" },
];

export default function Dashboard() {
    return (
        <div className="space-y-6 animate-fade-in text-hacker-text">

            {/* Header */}
            <div className="flex justify-between items-center pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-hacker-green">COMMAND_CENTER</h2>
                    <p className="text-hacker-muted mt-1 text-sm">Real-time simulation telemetry</p>
                </div>
                <div className="flex space-x-2">
                    <div className="px-3 py-1 bg-hacker-surface border border-hacker-green rounded text-hacker-green text-sm flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-hacker-green animate-pulse"></span>
                        <span>SYSTEM ONLINE</span>
                    </div>
                </div>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {OVERVIEW_METRICS.map((metric, i) => {
                    const Icon = metric.icon;
                    return (
                        <div key={i} className="bg-hacker-surface border border-hacker-border p-5 shadow-[0_0_15px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1 h-full bg-hacker-border group-hover:bg-hacker-green transition-colors duration-300"></div>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-hacker-muted text-sm font-medium">{metric.title}</p>
                                    <h3 className="text-3xl font-bold mt-2 text-white">{metric.value}</h3>
                                </div>
                                <div className={`p-2 bg-hacker-bg rounded-lg \${metric.color}`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Area Chart */}
                <div className="lg:col-span-2 bg-hacker-surface border border-hacker-border p-5 shadow-lg">
                    <h3 className="text-lg font-semibold mb-4 text-hacker-green">Engagement Timeline</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={ENGAGEMENT_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0070f3" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0070f3" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#00ff41" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorCreds" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ff003c" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ff003c" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="name" stroke="#888" tick={{ fill: '#888' }} />
                                <YAxis stroke="#888" tick={{ fill: '#888' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
                                    itemStyle={{ fontSize: '14px' }}
                                />
                                <Area type="monotone" dataKey="sent" stroke="#0070f3" fillOpacity={1} fill="url(#colorSent)" />
                                <Area type="monotone" dataKey="clicks" stroke="#00ff41" fillOpacity={1} fill="url(#colorClicks)" />
                                <Area type="monotone" dataKey="credentials" stroke="#ff003c" fillOpacity={1} fill="url(#colorCreds)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart & Activity */}
                <div className="flex flex-col gap-6">
                    <div className="bg-hacker-surface border border-hacker-border p-5 shadow-lg flex-1">
                        <h3 className="text-lg font-semibold mb-2 text-hacker-green">Module Distribution</h3>
                        <div className="h-[180px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={MODULE_DIST} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value" stroke="none">
                                        {MODULE_DIST.map((_entry, index) => (
                                            <Cell key={`cell-\${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Activity Log bottom */}
            <div className="bg-hacker-surface border border-hacker-border p-5 shadow-lg">
                <h3 className="text-lg font-semibold mb-4 text-hacker-green flex items-center gap-2">
                    <Terminal className="w-5 h-5" /> LIVE_TRAFFIC_LOG
                </h3>
                <div className="space-y-2 font-mono text-sm max-h-[200px] overflow-y-auto">
                    {RECENT_ACTIVITY.map((log, i) => (
                        <div key={i} className="flex space-x-4 p-2 hover:bg-[#1a1a1a] border-b border-[#222] last:border-0 items-start">
                            <span className="text-hacker-muted">{log.time}</span>
                            <span className={`px-2 py-0.5 rounded text-xs \${
                log.module === 'SYS' ? 'bg-blue-900/30 text-blue-400' :
                log.module === 'QR' ? 'bg-green-900/30 text-hacker-green' :
                'bg-red-900/30 text-hacker-red'
              }` }>
                                {log.module}
                            </span>
                            <span className="text-gray-300">{log.event}</span>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    )
}
