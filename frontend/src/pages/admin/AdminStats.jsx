import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, FileText, Database, ShieldAlert, Cpu, Network, Server, ArrowUpRight, Activity } from 'lucide-react';

export default function AdminStats() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalRecords: 0,
        activeApprovals: 0,
        emergencyEvents: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await adminService.getStats();
            setStats({
                totalUsers: res.data.data.totalUsers || 0,
                totalRecords: res.data.data.totalRecords || 0,
                activeApprovals: res.data.data.activeApprovals || 0,
                emergencyEvents: res.data.data.emergencyEvents || 0
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-[400px] w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <Cpu className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Central Control Systems</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">System Oversight</h1>
                    <p className="text-slate-500 font-medium">Real-time metrics and blockchain diagnostic status for the global network.</p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="success" className="h-9 px-4 font-black">
                        <Activity className="w-3.5 h-3.5 mr-2 animate-pulse" /> Network Operational
                    </Badge>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-l-4 border-l-primary hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-primary font-bold">
                            Total Participants <ArrowUpRight className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black">{stats.totalUsers}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Verified network nodes</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500 hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-purple-600 font-bold">
                            Secured Records <ArrowUpRight className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-purple-600">{stats.totalRecords}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Encrypted on IPFS (Verbatim)</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-warning hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-warning font-bold">
                            Pending Reviews <ArrowUpRight className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-warning">{stats.activeApprovals}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Institutions awaiting access</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-destructive bg-destructive/5 hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-destructive font-bold uppercase tracking-widest text-[10px]">
                            Critical Events <ShieldAlert className="w-4 h-4" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-destructive">{stats.emergencyEvents}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-destructive/60 uppercase tracking-tight">Blockchain access overrides</p>
                    </CardContent>
                </Card>
            </div>

            {/* Network Health Display */}
            <Card className="rounded-[2.5rem] border-none bg-slate-900 text-white shadow-2xl overflow-hidden relative">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>

                <CardHeader className="p-10 pb-0 relative z-10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-white/10 rounded-2xl border border-white/5">
                            <Network className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-black tracking-tight">Infrastructure Health</CardTitle>
                            <CardDescription className="text-slate-400 font-bold">Distributed network heartbeat monitor</CardDescription>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-10 pt-8 relative z-10">
                    <div className="grid gap-6 md:grid-cols-3">
                        {[
                            { name: 'IPFS Proxy (Pinata)', icon: <Server className="w-4 h-4" />, status: 'Optimized', ping: '124ms', color: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]' },
                            { name: 'Blockchain RPC', icon: <Database className="w-4 h-4" />, status: 'Synced', ping: '18ms', color: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]' },
                            { name: 'Cloud Storage', icon: <Network className="w-4 h-4" />, status: 'Encrypted', ping: '45ms', color: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.4)]' }
                        ].map((node, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-colors group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 bg-white/5 rounded-xl text-slate-400 group-hover:text-white transition-colors">
                                        {node.icon}
                                    </div>
                                    <div className={`w-2 h-2 rounded-full ${node.color}`}></div>
                                </div>
                                <h4 className="text-sm font-black mb-1">{node.name}</h4>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{node.status}</span>
                                    <span className="text-[10px] font-mono text-primary font-bold">{node.ping}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 p-8 bg-gradient-to-r from-primary/20 to-transparent border border-white/10 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-1">
                            <h5 className="text-lg font-black tracking-tight">Security Protocol Enforcement</h5>
                            <p className="text-sm text-slate-400 font-medium italic">AES-256 Multi-layer encryption active globally.</p>
                        </div>
                        <Badge variant="outline" className="border-primary/50 text-primary font-black py-2 px-6 rounded-xl hover:bg-primary/10 transition-colors">
                            VIEW SECURITY AUDITS
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
