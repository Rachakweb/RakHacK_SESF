import { Trophy, Award, ShieldAlert, Biohazard } from 'lucide-react';

const MOCK_LEADERBOARD = [
    { dept: "Engineering", score: 92.5, targets: 85, phished: 2, rank: 1 },
    { dept: "Human Resources", score: 88.0, targets: 12, phished: 1, rank: 2 },
    { dept: "Marketing", score: 81.2, targets: 45, phished: 8, rank: 3 },
    { dept: "Finance", score: 76.5, targets: 30, phished: 12, rank: 4 },
    { dept: "Sales", score: 62.1, targets: 110, phished: 45, rank: 5 },
];

export default function Leaderboard() {
    return (
        <div className="space-y-6 animate-fade-in text-hacker-text">

            <div className="flex justify-between items-center pb-4 border-b border-hacker-border">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        GAMIFIED_LEADERBOARD
                    </h2>
                    <p className="text-hacker-muted mt-1 text-sm">Real-time departmental resilience scoring</p>
                </div>
            </div>

            <div className="bg-hacker-surface border border-hacker-border shadow-lg p-6 relative overflow-hidden">
                {/* Subtle background icon */}
                <Biohazard className="absolute -bottom-10 -right-10 w-64 h-64 text-[#1a1a1a] pointer-events-none" />

                <div className="relative z-10 w-full overflow-x-auto">
                    <table className="w-full text-left font-mono">
                        <thead>
                            <tr className="border-b border-[#333] text-hacker-muted text-sm tracking-wider">
                                <th className="pb-3 px-4">RANK</th>
                                <th className="pb-3 px-4">DEPARTMENT</th>
                                <th className="pb-3 px-4">RESILIENCE SCORE</th>
                                <th className="pb-3 px-4">TARGETS</th>
                                <th className="pb-3 px-4">COMPROMISED</th>
                            </tr>
                        </thead>
                        <tbody>
                            {MOCK_LEADERBOARD.map((dept, idx) => (
                                <tr key={idx} className="border-b border-[#222] hover:bg-[#1a1a1a] transition-colors">
                                    <td className="py-4 px-4 font-bold text-lg flex items-center gap-2">
                                        {dept.rank === 1 && <Award className="w-5 h-5 text-yellow-500" />}
                                        {dept.rank === 2 && <Award className="w-5 h-5 text-gray-300" />}
                                        {dept.rank === 3 && <Award className="w-5 h-5 text-amber-700" />}
                                        <span className={dept.rank <= 3 ? 'text-white' : 'text-hacker-muted'}>
                                            #{dept.rank}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-white text-lg">{dept.dept}</td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-3">
                                            <span className={`font-bold text-xl \${
                        dept.score >= 90 ? 'text-hacker-green' :
                        dept.score >= 75 ? 'text-yellow-500' : 'text-hacker-red'
                      }` }>
                                                {dept.score}
                                            </span>
                                            <div className="w-32 h-2 bg-black rounded-full overflow-hidden border border-[#333]">
                                                <div
                                                    className={`h-full \${
                            dept.score >= 90 ? 'bg-hacker-green' :
                            dept.score >= 75 ? 'bg-yellow-500' : 'bg-hacker-red'
                          }` }
                                                    style={{ width: `\${dept.score}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-gray-400">{dept.targets}</td>
                                    <td className="py-4 px-4">
                                        <span className={`px-2 py-1 rounded text-xs border \${
                      dept.phished === 0 ? 'text-hacker-green border-hacker-green bg-hacker-green_glow' :
                      dept.phished > dept.targets * 0.2 ? 'text-hacker-red border-hacker-red bg-red-900/20' :
                      'text-yellow-500 border-yellow-500 bg-yellow-900/20'
                    }` }>
                                            <ShieldAlert className="inline w-3 h-3 mr-1 mb-0.5" />
                                            {dept.phished} BREACHED
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
