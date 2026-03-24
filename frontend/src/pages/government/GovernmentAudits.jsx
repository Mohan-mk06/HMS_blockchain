import { useState, useEffect } from 'react';
import { governmentService } from '../../services/governmentService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldAlert, ScrollText, Database, History, Activity, Clock, User, Fingerprint } from 'lucide-react';

export default function GovernmentAudits() {
    const [auditLogs, setAuditLogs] = useState([]);
    const [emergencyLogs, setEmergencyLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const [auditRes, emergRes] = await Promise.all([
                governmentService.getAuditLogs(),
                governmentService.getEmergencyLogs()
            ]);
            setAuditLogs(auditRes.data.data);
            setEmergencyLogs(emergRes.data.data);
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
                <Skeleton className="h-[600px] w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-10 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <History className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Blockchain Transparency</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">System Audits</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Monitor blockchain-verified system activity, life-critical emergency events, and medical access overrides in real-time.
                    </p>
                </div>
                <Badge variant="outline" className="h-9 px-4 border-primary/20 text-primary font-bold bg-primary/5">
                    <Database className="w-3.5 h-3.5 mr-2" /> Ledger Synced
                </Badge>
            </div>

            <Tabs defaultValue="emergency" className="w-full">
                <div className="flex items-center justify-center sm:justify-start">
                    <TabsList className="bg-slate-100/50 p-1 rounded-2xl border border-slate-200 shadow-sm">
                        <TabsTrigger value="emergency" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm font-bold gap-2">
                            <ShieldAlert className="w-4 h-4 text-destructive" /> Emergency Overrides
                        </TabsTrigger>
                        <TabsTrigger value="audit" className="rounded-xl px-6 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-sm font-bold gap-2">
                            <Activity className="w-4 h-4 text-primary" /> Active Activity Ledger
                        </TabsTrigger>
                    </TabsList>
                </div>

                <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <TabsContent value="emergency">
                        <Card className="border-none shadow-2xl shadow-slate-200/50 overflow-hidden">
                            <CardHeader className="bg-gradient-to-r from-red-500/5 to-transparent border-b border-slate-100 p-8">
                                <CardTitle className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                    <div className="p-2 bg-red-100 rounded-xl text-red-600">
                                        <ShieldAlert className="w-6 h-6" />
                                    </div>
                                    Emergency Access Logs
                                </CardTitle>
                                <CardDescription className="text-slate-500 font-medium">Life-critical record overrides invoked by medical professionals globally.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/50 border-b font-black">
                                            <tr>
                                                <th className="px-6 py-5">Doctor / Wallet</th>
                                                <th className="px-6 py-5">Patient Identifier</th>
                                                <th className="px-6 py-5">Rationale</th>
                                                <th className="px-6 py-5">Verification</th>
                                                <th className="px-6 py-5 text-right">Timestamp</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {emergencyLogs.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="text-center py-20 bg-white">
                                                        <Clock className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                                                        <p className="text-slate-400 font-bold italic">No critical events recorded in this cycle.</p>
                                                    </td>
                                                </tr>
                                            ) : emergencyLogs.map(log => (
                                                <tr key={log._id} className="border-b last:border-0 hover:bg-slate-50 transition-colors group">
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 group-hover:border-primary/20">
                                                                <User className="w-4 h-4 text-slate-400" />
                                                            </div>
                                                            <span className="font-bold text-slate-700 font-mono text-xs">{log.doctorWallet?.slice(0, 10)}...</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <Fingerprint className="w-3.5 h-3.5 text-primary/50" />
                                                            <span className="font-black text-primary text-[10px] uppercase tracking-tighter">{log.patientWallet?.slice(0, 12) || log.patientDHID}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <p className="text-red-700 font-bold bg-red-50 rounded-lg px-3 py-1.5 border border-red-100/50 text-xs italic">
                                                            "{log.reason}"
                                                        </p>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <Badge variant={log.approvalMode === 'timeout' ? 'warning' : 'secondary'} className="font-black">
                                                            {log.approvalMode}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-5 text-right font-bold text-slate-400 text-xs">
                                                        {new Date(log.createdAt || log.accessGrantedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="audit">
                        <Card className="border-none shadow-2xl shadow-slate-200/50 overflow-hidden">
                            <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-slate-100 p-8">
                                <CardTitle className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-xl text-primary">
                                        <Database className="w-6 h-6" />
                                    </div>
                                    Network Activity Ledger
                                </CardTitle>
                                <CardDescription className="text-slate-500 font-medium">Read-only immutable history mirroring the global blockchain state.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8">
                                {auditLogs.length === 0 ? (
                                    <div className="text-center py-12 text-slate-400 italic">No network activity synced.</div>
                                ) : (
                                    <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-100">
                                        {auditLogs.map(log => (
                                            <div key={log._id} className="relative pl-12 group">
                                                <div className="absolute left-0 top-0 w-10 h-10 rounded-2xl bg-white border-2 border-slate-100 flex items-center justify-center shadow-sm group-hover:border-primary/30 transition-colors z-10">
                                                    <ScrollText className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                                                </div>
                                                <div className="bg-slate-50/50 p-5 rounded-3xl border border-slate-100 hover:border-slate-200 transition-all">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <h4 className="text-base font-black text-slate-900 capitalize tracking-tight">
                                                            {log.action.replace(/_/g, ' ')}
                                                        </h4>
                                                        <Badge variant="outline" className="bg-white text-[10px] font-bold">
                                                            {new Date(log.timestamp).toLocaleTimeString()}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-500 leading-relaxed">{log.details}</p>
                                                    <div className="mt-4 pt-3 border-t border-slate-200/50 flex items-center justify-between">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-success"></div> Block Confirmed
                                                        </span>
                                                        <span className="text-[10px] font-bold text-slate-300">
                                                            {new Date(log.timestamp).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
