import { useState, useEffect } from 'react';
import { insuranceService } from '../../services/insuranceService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
    BriefcaseMedical,
    CheckCircle,
    XCircle,
    Clock,
    ShieldAlert,
    FileText,
    DollarSign,
    User,
    Search,
    History,
    FileSearch,
    ArrowUpRight
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export default function InsuranceClaims() {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeClaim, setActiveClaim] = useState(null);
    const [requesting, setRequesting] = useState(false);

    useEffect(() => {
        loadClaims();
    }, []);

    const loadClaims = async () => {
        try {
            const res = await insuranceService.getClaims();
            setClaims(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDecision = async (id, status) => {
        try {
            await insuranceService.updateClaimDecision(id, status);
            loadClaims();
        } catch (err) {
            console.error(`Failed to ${status} claim`, err);
        }
    };

    const handleRequestAccess = async (e) => {
        e.preventDefault();
        if (!activeClaim) return;

        setRequesting(true);
        try {
            await insuranceService.requestRecordAccess({
                patientDHID: activeClaim.patientDHID,
                scope: `Claim Validation: ${activeClaim.claimId}`
            });
            setActiveClaim(null);
            loadClaims();
        } catch (err) {
            console.error("Failed to request access", err);
            alert(err.response?.data?.message || 'Failed to request access');
        } finally {
            setRequesting(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <div className="grid gap-6">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-44 rounded-[2.5rem]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-teal-600">
                        <BriefcaseMedical className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-teal-600/70">Carrier Operations</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Active Claims</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Verify health event authenticity using decentralized identity and issue real-time payment settlements.
                    </p>
                </div>
                <div className="bg-teal-50 p-4 px-6 rounded-3xl border border-teal-100 flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">Pending Review</p>
                        <p className="text-2xl font-black text-teal-900">{claims.filter(c => c.status === 'pending').length}</p>
                    </div>
                    <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <History className="w-5 h-5 text-teal-600" />
                    </div>
                </div>
            </div>

            <Dialog open={!!activeClaim} onOpenChange={(open) => !open && setActiveClaim(null)}>
                <DialogContent className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-w-lg">
                    <div className="relative p-10 bg-white">
                        <DialogHeader>
                            <div className="h-14 w-14 rounded-2xl bg-teal-100 flex items-center justify-center mb-4">
                                <FileSearch className="h-7 w-7 text-teal-600" />
                            </div>
                            <DialogTitle className="text-2xl font-black text-slate-900">Validation Protocol</DialogTitle>
                            <DialogDescription className="text-slate-500 font-bold">
                                Requesting secure access to the patient's medical records for evidence-based claim auditing.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="pt-8 space-y-6">
                            <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Target Identity</span>
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center border border-slate-200">
                                        <User className="w-5 h-5 text-slate-400" />
                                    </div>
                                    <p className="font-mono text-sm font-black text-slate-700">{activeClaim?.patientDHID}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button className="h-14 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black shadow-xl shadow-teal-200 gap-2 active:scale-95 transition-transform" onClick={handleRequestAccess} disabled={requesting}>
                                    {requesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldAlert className="w-5 h-5" />}
                                    Initialize Access Request
                                </Button>
                                <Button type="button" variant="ghost" className="h-12 rounded-xl text-slate-400 font-bold" onClick={() => setActiveClaim(null)}>
                                    Cancel Auditor
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="grid gap-6">
                {claims.length === 0 ? (
                    <div className="py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 grayscale">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">Carrier Queue Clear</h3>
                        <p className="text-slate-400 font-medium italic mt-2">No incoming reimbursement requests at this time.</p>
                    </div>
                ) : (
                    claims.map(claim => {
                        const statusColors = {
                            'pending': 'border-l-blue-500 bg-blue-50/20 text-blue-600',
                            'under_review': 'border-l-warning bg-warning/5 text-warning',
                            'approved': 'border-l-success bg-success/5 text-success',
                            'rejected': 'border-l-destructive bg-destructive/5 text-destructive'
                        };
                        const currentStyle = statusColors[claim.status] || 'border-l-slate-400';

                        return (
                            <Card key={claim._id} className="group relative overflow-hidden rounded-[2.5rem] border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500">
                                <div className={`absolute top-0 left-0 w-2 h-full bg-current ${currentStyle.split(' ')[0]}`}></div>

                                <div className="flex flex-col lg:flex-row p-8 gap-8 items-start lg:items-center">
                                    {/* Claim Identity */}
                                    <div className="flex items-center gap-6 flex-1 min-w-0">
                                        <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 border ${currentStyle.split(' ').slice(1).join(' ')}`}>
                                            <BriefcaseMedical className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-1.5 min-w-0">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                                                    #{claim.claimId.substring(4, 12).toUpperCase()}
                                                </h3>
                                                <Badge variant="outline" className={`text-[10px] font-black uppercase tracking-widest border-current/20 ${currentStyle.split(' ')[2]}`}>
                                                    {claim.status.replace(/_/g, ' ')}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-300" /> <span className="font-mono text-[10px]">{claim.patientDHID}</span></span>
                                                <span className="flex items-center gap-1.5 text-blue-500 bg-blue-50 px-2 py-0.5 rounded-lg"><FileText className="w-3.5 h-3.5" /> Records: {claim.relatedRecordIds?.length || 0}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Financial Data */}
                                    <div className="px-8 lg:border-x lg:border-slate-100 min-w-48 text-center lg:text-left">
                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Requested Liquid</p>
                                        <div className="flex items-center gap-1 justify-center lg:justify-start">
                                            <span className="text-3xl font-black text-slate-900">${claim.amount.toLocaleString()}</span>
                                            <ArrowUpRight className="w-5 h-5 text-success" />
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-row lg:flex-col gap-3 shrink-0 w-full lg:w-48">
                                        {claim.status === 'pending' || claim.status === 'under_review' ? (
                                            <>
                                                <Button
                                                    variant="outline"
                                                    className="h-12 w-full rounded-2xl border-slate-200 text-slate-500 hover:bg-slate-50 font-black gap-2 transition-all"
                                                    onClick={() => setActiveClaim(claim)}
                                                >
                                                    <FileSearch className="w-4 h-4" /> Audit Records
                                                </Button>
                                                <div className="flex gap-2 w-full">
                                                    <Button className="h-12 flex-1 rounded-2xl bg-success hover:bg-emerald-700 text-white font-black shadow-lg shadow-success/10 transform transition-all active:scale-95" onClick={() => handleDecision(claim._id, 'approved')}>
                                                        Pay
                                                    </Button>
                                                    <Button variant="outline" className="h-12 flex-1 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/5 font-black active:scale-95 transition-all" onClick={() => handleDecision(claim._id, 'rejected')}>
                                                        Deny
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex flex-col items-end gap-1 px-4">
                                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Logged Event</span>
                                                <span className="text-sm font-black text-slate-500">{new Date(claim.updatedAt).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    );
}
