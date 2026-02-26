import { AlertTriangle, BookOpen, ShieldCheck } from 'lucide-react';

export default function AwarenessTraining() {
    return (
        <div className="min-h-screen bg-[#050505] text-hacker-text flex flex-col items-center justify-center p-6 font-sans">

            <div className="max-w-2xl w-full bg-[#0f0f0f] border-t-4 border-hacker-red shadow-2xl overflow-hidden animate-fade-in relative z-10">

                <div className="p-8 border-b border-[#222] bg-[#151515] flex items-start gap-4">
                    <div className="p-3 bg-red-900/30 rounded-full shrink-0">
                        <AlertTriangle className="w-10 h-10 text-hacker-red" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Oops! You clicked a simulated phishing link.</h1>
                        <p className="text-[#aaa] mt-2">
                            Don't worry, this was an authorized internal security test by the RakHacK SESF framework.
                            <strong> You have not been hacked or compromised.</strong>
                        </p>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-6 h-6 text-hacker-green" />
                        What just happened?
                    </h2>
                    <p className="text-gray-300 leading-relaxed">
                        You recently interacted with an email link, scanned a QR code, or plugged in a simulated USB drive that originated from an unknown or untrusted source. This redirected you instantly to this safe internal training page.
                    </p>

                    <div className="p-5 bg-blue-900/10 border border-blue-900/50 rounded-lg space-y-3">
                        <h3 className="font-bold text-blue-400 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" />
                            How to spot it next time:
                        </h3>
                        <ul className="list-disc pl-5 space-y-2 text-gray-300">
                            <li><strong>Verify the source:</strong> Always check the sender's actual email address, not just their display name.</li>
                            <li><strong>Hover before you click:</strong> Hover your mouse over URLs to see where they actually lead. Be wary of URL shorteners (bit.ly) or mismatched domains.</li>
                            <li><strong>Sense of Urgency:</strong> Attackers create artificial panic ("Your password expires in 2 hours") to force you into making mistakes.</li>
                            <li><strong>Unexpected Attachments:</strong> Never open unexpected ZIP, PDF, or Office Macro files, even if from people you know.</li>
                        </ul>
                    </div>
                </div>

                <div className="p-6 border-t border-[#222] bg-[#111] flex justify-end">
                    <button className="px-6 py-2 bg-hacker-green text-black font-bold rounded hover:bg-[#00cc33] transition-colors shadow-glow">
                        I Understand
                    </button>
                </div>
            </div>

            <div className="mt-8 text-center text-xs text-[#555] font-mono">
                RAKHACK LAB ENVIRONMENT - AUTHORIZED RED TEAM SIMULATION
                <br />
                IP LOGGED FOR INTERNAL TRAINING PURPOSES ONLY
            </div>
        </div>
    )
}
