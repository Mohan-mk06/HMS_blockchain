import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
    BriefcaseMedical,
    Plus,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    DollarSign,
    Link as LinkIcon,
    Search,
    ArrowUpRight,
    ArrowRight,
    ShieldCheck,
    CreditCard
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function InsuranceClaims() {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        insuranceId: '',
        amount: '',
        relatedRecordIds: ''
    });

    useEffect(() => {
        loadClaims();
    }, []);

    const loadClaims = async () => {
        try {
            const res = await patientService.getInsuranceClaims();
            setClaims(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleClaimSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                insuranceId: formData.insuranceId,
                claimAmount: Number(formData.amount),
                relatedRecordIds: formData.relatedRecordIds.split(',').map(s => s.trim().length > 0 ? s.trim() : null).filter(Boolean)
            };
            await patientService.submitInsuranceClaim(payload);
            setIsDialogOpen(false);
            setFormData({ insuranceId: '', amount: '', relatedRecordIds: '' });
            loadClaims();
        } catch (err) {
            console.error("Failed to submit claim", err);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-56 rounded-[2.5rem]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <BriefcaseMedical className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Coverage Management</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Reimbursement Gateway</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Monitor the status of your submitted health claims and securely attach blockchain records for validation.
                    </p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="h-14 px-8 rounded-2xl bg-primary hover:bg-teal-700 text-white font-black shadow-xl shadow-primary/20 gap-2 active:scale-95 transition-transform group">
                            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> New Reimbursement Request
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-w-lg">
                        <div className="relative p-10 bg-white">
                            <DialogHeader>
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                                    <DollarSign className="h-7 w-7 text-primary" />
                                </div>
                                <DialogTitle className="text-2xl font-black text-slate-900 tracking-tight">Claim Initialization</DialogTitle>
                                <DialogDescription className="text-slate-500 font-bold italic">
                                    Attach verifiable health records to request a secure reimbursement from your provider.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleClaimSubmit} className="space-y-6 pt-8">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Insurer Node ID</Label>
                                    <Input
                                        placeholder="CARRIER_UUID_0X..."
                                        value={formData.insuranceId}
                                        onChange={(e) => setFormData({ ...formData, insuranceId: e.target.value })}
                                        required
                                        className="h-14 px-6 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Requested Amount (USD)</Label>
                                    <div className="relative group">
                                        <Input
                                            type="number"
                                            placeholder="0.00"
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            required
                                            className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-black text-lg"
                                        />
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 transition-colors group-focus-within:text-primary" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2"><LinkIcon className="w-3 h-3" /> Record Proofs (CSV)</Label>
                                    <Input
                                        placeholder="REC_HASH_1, REC_HASH_2"
                                        value={formData.relatedRecordIds}
                                        onChange={(e) => setFormData({ ...formData, relatedRecordIds: e.target.value })}
                                        required
                                        className="h-14 px-6 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-mono text-sm"
                                    />
                                </div>
                                <div className="pt-4 flex flex-col gap-3">
                                    <Button type="submit" className="h-14 rounded-2xl bg-primary hover:bg-teal-700 text-white font-black shadow-xl shadow-primary/20 transform transition-all active:scale-95 group">
                                        Submit to Audit Chain <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                    <Button type="button" variant="ghost" className="h-12 rounded-xl text-slate-400 font-bold" onClick={() => setIsDialogOpen(false)}>Abort Submission</Button>
                                </div>
                            </form>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {claims.length === 0 ? (
                    <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 grayscale">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">Wallet Empty</h3>
                        <p className="text-slate-400 font-medium italic mt-2">No active claims found in your patient portal.</p>
                    </div>
                ) : (
                    claims.map(claim => {
                        const statusConfig = {
                            'approved': { icon: CheckCircle, class: 'text-success bg-success/5 border-success/10', badge: 'bg-success text-white' },
                            'rejected': { icon: XCircle, class: 'text-destructive bg-destructive/5 border-destructive/10', badge: 'bg-destructive text-white' },
                            'pending': { icon: Clock, class: 'text-blue-500 bg-blue-50/50 border-blue-100', badge: 'bg-blue-500 text-white' }
                        };
                        const config = statusConfig[claim.status] || statusConfig.pending;
                        const StatusIcon = config.icon;

                        return (
                            <Card key={claim._id} className="group relative overflow-hidden rounded-[2.5rem] border-slate-100 bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 hover:translate-y-[-4px]">
                                <CardHeader className="p-8 pb-4 border-b border-slate-50 bg-slate-50/30">
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100">
                                                <BriefcaseMedical className="w-5 h-5 text-slate-600" />
                                            </div>
                                            <CardTitle className="text-xl font-black text-slate-900 tracking-tight capitalize">Claim #{claim.claimId.substring(4, 12)}</CardTitle>
                                        </div>
                                        <Badge className={`h-8 px-4 rounded-full font-black text-[10px] uppercase tracking-widest border-none ${config.badge} flex items-center gap-2`}>
                                            <StatusIcon className="w-3.5 h-3.5" />
                                            {claim.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <p className="text-xs font-bold text-slate-400 mt-2 flex items-center gap-2">
                                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                                        Carrier: <span className="text-slate-600 italic font-black">{claim.insuranceId?.companyName || 'Carrier Node'}</span>
                                    </p>
                                </CardHeader>

                                <CardContent className="p-8 space-y-6">
                                    <div className="flex justify-between items-end bg-slate-50/50 p-6 rounded-[2rem] border border-slate-50 relative overflow-hidden group/item">
                                        <div className="absolute right-0 top-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 group-hover/item:bg-primary/10 transition-colors"></div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fiscal Request</p>
                                            <div className="flex items-center gap-1">
                                                <span className="text-3xl font-black text-slate-900">${claim.claimAmount?.toLocaleString() || '0'}</span>
                                                <ArrowUpRight className="w-5 h-5 text-success" />
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Treasury Status</p>
                                            <Badge variant="outline" className="h-8 rounded-xl font-bold border-slate-200 text-slate-600 gap-2">
                                                <CreditCard className="w-3 h-3" /> {claim.paymentStatus.toUpperCase()}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <FileText className="w-3.5 h-3.5" /> Evidence Chain
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {claim.relatedRecordIds.map((recId, idx) => (
                                                <Badge key={idx} variant="ghost" className="h-7 px-3 rounded-lg text-slate-500 bg-slate-100 hover:bg-slate-200 font-mono text-[10px] font-bold border-none">
                                                    {recId.substring(0, 10).toUpperCase()}...
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                                        <span>Identity Committed: {new Date(claim.createdAt).toLocaleDateString()}</span>
                                        <ShieldCheck className="w-4 h-4 opacity-30" />
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    );
}
