import { useState, useEffect } from 'react';
import { labService } from '../../services/labService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
    FlaskConical,
    CheckCircle,
    XCircle,
    Clock,
    Upload,
    Loader2,
    User,
    Dna,
    Calendar,
    ArrowRight,
    Search,
    ShieldCheck
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export default function LabOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Dialog state for uploading
    const [activeUploadOrder, setActiveUploadOrder] = useState(null);
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const res = await labService.getOrders();
            setOrders(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, action) => {
        try {
            if (action === 'accept') await labService.acceptOrder(id);
            else if (action === 'reject') await labService.rejectOrder(id);
            else if (action === 'process') await labService.processOrder(id);
            loadOrders();
        } catch (err) {
            console.error(`Failed to ${action} order`, err);
        }
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!uploadFile || !activeUploadOrder) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('report', uploadFile);
            await labService.uploadReport(activeUploadOrder, formData);
            setActiveUploadOrder(null);
            setUploadFile(null);
            loadOrders();
        } catch (err) {
            console.error("Failed to upload report", err);
            alert(err.response?.data?.message || 'Failed to upload report');
        } finally {
            setUploading(false);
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
                        <Skeleton key={i} className="h-40 rounded-3xl" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-purple-600">
                        <FlaskConical className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-purple-600/70">Bio-Analysis Queue</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Diagnostic Orders</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Process incoming test requests, schedule appointments, and upload encrypted results to the blockchain network.
                    </p>
                </div>
                <div className="bg-purple-50 p-4 px-6 rounded-3xl border border-purple-100 flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Active Tickets</p>
                        <p className="text-2xl font-black text-purple-900">{orders.length}</p>
                    </div>
                    <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <Loader2 className={`w-5 h-5 text-purple-600 ${loading ? 'animate-spin' : ''}`} />
                    </div>
                </div>
            </div>

            <Dialog open={!!activeUploadOrder} onOpenChange={(open) => !open && setActiveUploadOrder(null)}>
                <DialogContent className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-w-lg">
                    <div className="relative p-10 bg-white">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>

                        <DialogHeader>
                            <div className="h-12 w-12 rounded-2xl bg-purple-100 flex items-center justify-center mb-4">
                                <Upload className="h-6 w-6 text-purple-600" />
                            </div>
                            <DialogTitle className="text-2xl font-black text-slate-900">Finalize Diagnostic</DialogTitle>
                            <DialogDescription className="text-slate-500 font-bold">
                                Upload the completed test report PDF. Results are AES-256 encrypted and pinned to IPFS.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleUploadSubmit} className="space-y-6 pt-8">
                            <div className="space-y-3">
                                <Label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Report Payload (PDF-Only)</Label>
                                <div className="relative group">
                                    <Input
                                        type="file"
                                        accept="application/pdf"
                                        onChange={(e) => setUploadFile(e.target.files?.[0])}
                                        required
                                        className="h-16 px-6 rounded-2xl border-2 border-slate-100 focus:border-purple-500 focus:ring-0 transition-all font-bold cursor-pointer"
                                    />
                                    <Dna className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-hover:text-purple-400 transition-colors" />
                                </div>
                            </div>

                            <div className="pt-4 flex flex-col gap-3">
                                <Button
                                    className="h-14 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow-xl shadow-purple-200 gap-2 transform transition-transform active:scale-95"
                                    type="submit"
                                    disabled={uploading || !uploadFile}
                                >
                                    {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                                    Commit to Blockchain
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="h-12 rounded-xl text-slate-400 font-bold"
                                    onClick={() => setActiveUploadOrder(null)}
                                >
                                    Cancel & Return
                                </Button>
                            </div>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="grid gap-6">
                {orders.length === 0 ? (
                    <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">Queue is Clear</h3>
                        <p className="text-slate-400 font-medium italic mt-2">All bio-analysis requests have been processed.</p>
                    </div>
                ) : (
                    orders.map(order => {
                        const statusColors = {
                            'pending_lab_acceptance': 'border-l-warning bg-warning/5 text-warning',
                            'scheduled': 'border-l-blue-500 bg-blue-50/30 text-blue-600',
                            'processing': 'border-l-purple-500 bg-purple-50/30 text-purple-600',
                            'completed': 'border-l-success bg-success/5 text-success',
                            'rejected': 'border-l-destructive bg-destructive/5 text-destructive'
                        };

                        const currentStatusColor = statusColors[order.status] || 'border-l-slate-400';

                        return (
                            <Card key={order._id} className={`group relative overflow-hidden rounded-[2.5rem] border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500`}>
                                <div className={`absolute top-0 left-0 w-2 h-full bg-current ${currentStatusColor.split(' ')[0]}`}></div>

                                <div className="flex flex-col lg:flex-row p-8 gap-8 items-start lg:items-center">
                                    {/* Test Info */}
                                    <div className="flex items-center gap-6 flex-1 min-w-0">
                                        <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 border ${currentStatusColor.split(' ').slice(1).join(' ')}`}>
                                            <Dna className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-1.5 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-2xl font-black text-slate-900 truncate tracking-tight capitalize">
                                                    {order.testName}
                                                </h3>
                                                <Badge variant="outline" className={`text-[10px] font-black uppercase tracking-widest border-current/20 ${currentStatusColor.split(' ')[2]}`}>
                                                    {order.status.replace(/_/g, ' ')}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> <span className="font-mono text-[10px]">{order.patientDHID}</span></span>
                                                <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> <span className="font-mono text-[10px]">DOC:{order.doctorId?.dhid || order.doctorId}</span></span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Appointment / Schedule */}
                                    <div className="px-8 lg:border-x lg:border-slate-100 min-w-64">
                                        {order.appointmentDate ? (
                                            <div className="space-y-3">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Scheduled For</span>
                                                    <span className="text-sm font-black text-slate-900 flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-blue-500" />
                                                        {new Date(order.appointmentDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <Badge className="bg-blue-600/10 text-blue-600 border-none font-bold">
                                                    <Clock className="w-3 h-3 mr-1.5" /> {order.appointmentTime}
                                                </Badge>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs italic">
                                                <Clock className="w-4 h-4" /> Awaiting Schedule
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-row lg:flex-col gap-3 shrink-0 w-full lg:w-48">
                                        {order.status === 'pending_lab_acceptance' && (
                                            <>
                                                <Button
                                                    className="h-12 flex-1 rounded-2xl bg-success hover:bg-emerald-700 text-white font-black shadow-lg shadow-success/20 gap-2 transform transition-all active:scale-95"
                                                    onClick={() => handleStatusChange(order._id, 'accept')}
                                                >
                                                    <CheckCircle className="w-4 h-4" /> Accept
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="h-12 flex-1 rounded-2xl text-destructive border-slate-200 hover:bg-destructive/5 font-black shrink-0 transition-all"
                                                    onClick={() => handleStatusChange(order._id, 'reject')}
                                                >
                                                    <XCircle className="w-4 h-4" /> Decline
                                                </Button>
                                            </>
                                        )}

                                        {(order.status === 'accepted' || order.status === 'scheduled') && (
                                            <Button
                                                className="h-14 w-full rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black shadow-xl shadow-blue-200 gap-2 group/btn"
                                                onClick={() => handleStatusChange(order._id, 'process')}
                                            >
                                                Initiate Analysis <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </Button>
                                        )}

                                        {order.status === 'processing' && (
                                            <Button
                                                className="h-14 w-full rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow-xl shadow-purple-200 gap-2 active:scale-95 transition-transform"
                                                onClick={() => setActiveUploadOrder(order._id)}
                                            >
                                                <Upload className="w-4 h-4" /> Upload Report
                                            </Button>
                                        )}

                                        {order.status === 'completed' && (
                                            <Badge variant="success" className="h-12 w-full justify-center rounded-2xl text-sm font-black gap-2">
                                                <CheckCircle className="w-4 h-4" /> Finalized
                                            </Badge>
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
