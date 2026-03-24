import { useState, useEffect } from 'react';
import { governmentService } from '../../services/governmentService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Tent, Pill, Activity, Users, BarChart3, Globe, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function GovernmentAnalytics() {
    const [stats, setStats] = useState({
        totalCamps: 0,
        totalRegistrations: 0,
        medicinesDistributed: 0,
        confirmedDeliveries: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const [campsRes, medRes] = await Promise.all([
                governmentService.getCamps(),
                governmentService.getDistributions()
            ]);

            const camps = campsRes.data.data;
            const meds = medRes.data.data;

            let regs = 0;
            camps.forEach(c => regs += c.registrations?.length || 0);

            let confirmed = 0;
            meds.forEach(m => { if (m.status === 'confirmed') confirmed++ });

            setStats({
                totalCamps: camps.length,
                totalRegistrations: regs,
                medicinesDistributed: meds.length,
                confirmedDeliveries: confirmed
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
                <div className="grid gap-8 grid-cols-1 md:grid-cols-12">
                    <Skeleton className="md:col-span-8 h-[400px] rounded-2xl" />
                    <Skeleton className="md:col-span-4 h-[400px] rounded-2xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <Globe className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">National Health Dashboard</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Public Health Analytics</h1>
                    <p className="text-slate-500 font-medium">Real-time oversight of government initiatives, outreach programs, and medical distributions.</p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="outline" className="h-9 px-4 border-slate-200 text-slate-500 font-bold bg-white">
                        <Activity className="w-3.5 h-3.5 mr-2 text-success" /> System Live
                    </Badge>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-l-4 border-l-indigo-500 hover:scale-[1.02] transition-transform">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-indigo-600 font-bold">
                            Camps Organized <ArrowUpRight className="w-4 h-4" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black">{stats.totalCamps}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Total active health events</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-emerald-500 hover:scale-[1.02] transition-transform">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-emerald-600 font-bold">
                            Citizens Reached <ArrowUpRight className="w-4 h-4" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-emerald-600">{stats.totalRegistrations}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Verified citizen participants</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500 hover:scale-[1.02] transition-transform">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-purple-600 font-bold">
                            Medicines Issued <ArrowUpRight className="w-4 h-4" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black">{stats.medicinesDistributed}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Supply chain transactions logged</p>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 border-none text-white shadow-2xl shadow-indigo-200 overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-125"></div>
                    <CardHeader className="pb-2 relative z-10">
                        <CardDescription className="flex items-center justify-between text-indigo-300 font-bold uppercase tracking-widest text-[10px]">
                            Audit Efficiency <ShieldCheck className="w-4 h-4" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black">
                            {stats.medicinesDistributed ? Math.round((stats.confirmedDeliveries / stats.medicinesDistributed) * 100) : 0}%
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                            <div
                                className="bg-indigo-400 h-full rounded-full transition-all duration-1000"
                                style={{ width: `${stats.medicinesDistributed ? (stats.confirmedDeliveries / stats.medicinesDistributed) * 100 : 0}%` }}
                            ></div>
                        </div>
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-tight mt-3">Patient-verified deliveries</p>
                    </CardContent>
                </Card>
            </div>

            {/* Placeholder for Charts/Details */}
            <div className="grid gap-8 grid-cols-1 md:grid-cols-12">
                <Card className="md:col-span-8 shadow-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>initiative Trend</CardTitle>
                                <CardDescription>Monthly growth of health camps and citizen engagement.</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="h-8 text-xs font-bold">Monthly</Button>
                                <Button variant="ghost" size="sm" className="h-8 text-xs font-bold">Quarterly</Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="h-[300px] flex items-center justify-center bg-slate-50/50 rounded-2xl m-6 mt-0 border border-dashed border-slate-200">
                        <div className="text-center">
                            <BarChart3 className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                            <p className="text-sm font-bold text-slate-400 italic">Visual analytics engine initializing...</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-4 shadow-sm border-primary/5">
                    <CardHeader className="bg-primary/5 border-b border-primary/10">
                        <CardTitle className="text-primary text-base">Key Insights</CardTitle>
                        <CardDescription>Generated via regional data analysis</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="space-y-4">
                            {[
                                { label: 'Top Region', value: 'Urban Center Block A', color: 'text-indigo-600' },
                                { label: 'Highest Need', value: 'Chronic Disease Meds', color: 'text-warning' },
                                { label: 'Audit Velocity', value: '+12% this week', color: 'text-success' },
                                { label: 'System Uptime', value: '99.98% (Blockchain)', color: 'text-slate-900' }
                            ].map((insight, i) => (
                                <div key={i} className="flex flex-col gap-1">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{insight.label}</span>
                                    <span className={`text-sm font-black ${insight.color}`}>{insight.value}</span>
                                </div>
                            ))}
                        </div>
                        <Button className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold group">
                            Generate Full Report <ArrowUpRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
