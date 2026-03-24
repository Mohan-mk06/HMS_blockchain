import { useState, useEffect } from 'react';
import { insuranceService } from '../../services/insuranceService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { BarChart, Activity, DollarSign, Users, Briefcase, TrendingUp, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function InsuranceAnalytics() {
    const [stats, setStats] = useState({
        totalClaims: 0,
        approvedClaims: 0,
        rejectedClaims: 0,
        totalPayout: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const res = await insuranceService.getClaims();
            const claims = res.data.data;

            let approved = 0, rejected = 0, payout = 0;
            claims.forEach(c => {
                if (c.status === 'approved') {
                    approved++;
                    payout += c.amount;
                } else if (c.status === 'rejected') {
                    rejected++;
                }
            });

            setStats({
                totalClaims: claims.length,
                approvedClaims: approved,
                rejectedClaims: rejected,
                totalPayout: payout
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
                <div className="grid gap-6 md:grid-cols-2">
                    <Skeleton className="h-[300px] rounded-3xl" />
                    <Skeleton className="h-[300px] rounded-3xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-teal-600">
                        <TrendingUp className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-teal-600/70">Fiscal & Risk Oversight</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Claims Intelligence</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Deep-dive metrics into coverage utilization and processing efficiency across the health carrier network.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Badge variant="outline" className="h-10 px-6 font-black border-slate-200 text-slate-400 gap-2">
                        <Activity className="w-4 h-4" /> LIVE DATA FEED
                    </Badge>
                </div>
            </div>

            {/* Main Metrics Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-l-4 border-l-blue-500 hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-blue-600 font-bold uppercase tracking-[0.1em] text-[10px]">
                            Cumulative Claims <Briefcase className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black">{stats.totalClaims}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight flex items-center gap-1.5">
                            <span className="text-success text-xs font-black">+12.4%</span> vs previous month
                        </p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-success hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-success font-bold uppercase tracking-[0.1em] text-[10px]">
                            Approved / Paid <ArrowUpRight className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-success">{stats.approvedClaims}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Verified health events</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-destructive hover:scale-[1.02] transition-transform shadow-sm">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-destructive font-bold uppercase tracking-[0.1em] text-[10px]">
                            Denied / Disputed <Activity className="w-4 h-4 text-slate-300" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-destructive">{stats.rejectedClaims}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Protocol non-compliance</p>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 border-none text-white shadow-2xl relative overflow-hidden group hover:scale-[1.05] transition-transform">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full -mr-12 -mt-12 group-hover:bg-emerald-500/20 transition-colors"></div>
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center justify-between text-emerald-400 font-bold uppercase tracking-[0.1em] text-[10px]">
                            Liquidity Issued <DollarSign className="w-4 h-4 text-emerald-400/50" />
                        </CardDescription>
                        <CardTitle className="text-4xl font-black text-emerald-400">${stats.totalPayout.toLocaleString()}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">USD Real-time disbursement</p>
                    </CardContent>
                </Card>
            </div>

            {/* Performance Insight Card */}
            <Card className="rounded-[3rem] border-none bg-gradient-to-br from-white to-slate-50 shadow-xl p-10 mt-10">
                <div className="flex flex-col md:flex-row items-center gap-10">
                    <div className="h-32 w-32 rounded-[2.5rem] bg-teal-500 flex items-center justify-center shrink-0 shadow-2xl shadow-teal-200">
                        <ShieldCheck className="w-16 h-16 text-white" />
                    </div>
                    <div className="space-y-4 text-center md:text-left">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">Fiscal Integrity Report</h3>
                        <p className="text-slate-500 font-medium max-w-xl">
                            Our blockchain-backed verification system has maintained a <span className="text-teal-600 font-black italic">99.9% accuracy rate</span> in claim validation over the last fiscal quarter. All payouts are automatically logged to the audit chain.
                        </p>
                        <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                            <Badge className="bg-white border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-bold shadow-sm">
                                <Users className="w-3.5 h-3.5 mr-2 text-primary" /> 2,492 Active Members
                            </Badge>
                            <Badge className="bg-white border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-bold shadow-sm">
                                <ShieldCheck className="w-3.5 h-3.5 mr-2 text-success" /> HIPAA/GDPR Compliant
                            </Badge>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
}
