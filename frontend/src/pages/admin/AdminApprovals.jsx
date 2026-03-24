import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    CheckCircle,
    XCircle,
    Stethoscope,
    FlaskConical,
    BriefcaseMedical,
    ShieldCheck,
    Mail,
    Fingerprint,
    Award,
    Clock,
    UserCircle,
    Building2,
    Search
} from 'lucide-react';

export default function AdminApprovals() {
    const [doctors, setDoctors] = useState([]);
    const [labs, setLabs] = useState([]);
    const [insurance, setInsurance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [docRes, labRes, insRes] = await Promise.all([
                adminService.getPendingDoctors(),
                adminService.getPendingLabs(),
                adminService.getPendingInsurance()
            ]);
            setDoctors(docRes.data.data);
            setLabs(labRes.data.data);
            setInsurance(insRes.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (type, id, action) => {
        try {
            if (type === 'doctor') {
                if (action === 'approve') await adminService.approveDoctor(id);
                else await adminService.rejectDoctor(id);
            } else if (type === 'lab') {
                if (action === 'approve') await adminService.approveLab(id);
                else await adminService.rejectLab(id);
            } else if (type === 'insurance') {
                if (action === 'approve') await adminService.approveInsurance(id);
                else await adminService.rejectInsurance(id);
            }
            loadData();
        } catch (err) {
            console.error(`Failed to ${action} ${type}`, err);
            alert(err.response?.data?.message || `Failed to ${action}`);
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

    const renderList = (items, type, icon, colorClass) => {
        if (items.length === 0) {
            return (
                <div className="py-24 text-center bg-white rounded-[2rem] border border-dashed border-slate-200 animate-in fade-in duration-500">
                    <Search className="w-16 h-16 text-slate-100 mx-auto mb-4" />
                    <h3 className="text-xl font-black text-slate-400">Clear Queue</h3>
                    <p className="text-slate-400 font-medium italic mt-2">No pending {type} registrations matching this filter.</p>
                </div>
            );
        }

        return (
            <div className="grid gap-6 animate-in slide-in-from-bottom-4 duration-500">
                {items.map(item => (
                    <Card key={item._id} className="relative overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 rounded-[2.5rem] border-slate-100">
                        <div className={`absolute top-0 left-0 w-2 h-full ${colorClass}`}></div>

                        <div className="flex flex-col lg:flex-row p-8 gap-8 items-start lg:items-center">
                            {/* Identity Block */}
                            <div className="flex items-center gap-6 flex-1 min-w-0">
                                <div className={`h-16 w-16 rounded-2xl flex items-center justify-center border shrink-0 ${colorClass.replace('bg-', 'bg-').replace('500', '100')} ${colorClass.replace('bg-', 'text-')}`}>
                                    {icon}
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-2xl font-black text-slate-900 truncate tracking-tight">
                                            {type === 'doctor' ? `Dr. ${item.name}` : item.name}
                                        </h3>
                                        <Badge variant="outline" className="bg-slate-50 text-[10px] font-black uppercase tracking-widest border-slate-200">
                                            Role: {type}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-slate-500 font-bold text-sm">
                                        <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {item.email}</span>
                                        <span className="flex items-center gap-1.5 flex-1 min-w-0"><Fingerprint className="w-3.5 h-3.5" /> <span className="truncate font-mono text-[10px]">{item.walletAddress || 'UNLINKED_WALLET'}</span></span>
                                    </div>
                                </div>
                            </div>

                            {/* Credentials Grid */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-3 px-8 lg:border-x lg:border-slate-100 min-w-80">
                                {type === 'doctor' && (
                                    <>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">License ID</span>
                                            <span className="text-sm font-black text-slate-900 flex items-center gap-2"><Award className="w-3.5 h-3.5 text-primary" /> {item.licenseNumber}</span>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Specialization</span>
                                            <span className="text-sm font-black text-primary">{item.specialization}</span>
                                        </div>
                                    </>
                                )}
                                {type === 'lab' && (
                                    <>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Lab Permit</span>
                                            <span className="text-sm font-black text-slate-900">{item.licenseNumber}</span>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tier/Type</span>
                                            <span className="text-sm font-black text-purple-600 capitalize">{item.labType?.replace('_', ' ')}</span>
                                        </div>
                                    </>
                                )}
                                {type === 'insurance' && (
                                    <div className="col-span-2 space-y-1">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Regulatory ID</span>
                                        <span className="text-sm font-black text-teal-600 uppercase italic tracking-tighter">{item.licenseNumber}</span>
                                    </div>
                                )}
                            </div>

                            {/* Action Block */}
                            <div className="flex flex-row lg:flex-col gap-3 shrink-0 w-full lg:w-48">
                                <Button
                                    className="h-12 flex-1 rounded-2xl bg-success hover:bg-emerald-700 text-white font-black shadow-xl shadow-success/20 gap-2 transform transition-transform active:scale-95"
                                    onClick={() => handleAction(type, item._id, 'approve')}
                                >
                                    <ShieldCheck className="w-4 h-4" /> Finalize
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-12 flex-1 rounded-2xl text-destructive border-slate-200 hover:bg-destructive/5 font-black gap-2 transition-all hover:border-destructive/30"
                                    onClick={() => handleAction(type, item._id, 'reject')}
                                >
                                    <XCircle className="w-4 h-4" /> Decline
                                </Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Governance & Identity</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Pending Approvals</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Verify institutional credentials before enabling system write access. Approved entities are permanently logged to the identity vault.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-slate-400 bg-slate-50 p-2 px-4 rounded-xl border border-slate-100">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-bold italic">Queue last synced just now</span>
                </div>
            </div>

            <Tabs defaultValue="doctors" className="w-full">
                <div className="flex overflow-x-auto pb-2 scrollbar-hide">
                    <TabsList className="bg-slate-100/50 p-1.5 rounded-[2rem] border border-slate-200 shadow-sm min-w-max">
                        <TabsTrigger value="doctors" className="rounded-full px-8 py-3 data-[state=active]:bg-white data-[state=active]:shadow-md font-black gap-2 transition-all">
                            <Stethoscope className="w-4 h-4 text-primary" /> Professional Doctors ({doctors.length})
                        </TabsTrigger>
                        <TabsTrigger value="labs" className="rounded-full px-8 py-3 data-[state=active]:bg-white data-[state=active]:shadow-md font-black gap-2 transition-all">
                            <FlaskConical className="w-4 h-4 text-purple-600" /> Bio-Laboratories ({labs.length})
                        </TabsTrigger>
                        <TabsTrigger value="insurance" className="rounded-full px-8 py-3 data-[state=active]:bg-white data-[state=active]:shadow-md font-black gap-2 transition-all">
                            <Building2 className="w-4 h-4 text-teal-600" /> Carrier Networks ({insurance.length})
                        </TabsTrigger>
                    </TabsList>
                </div>

                <div className="mt-10">
                    <TabsContent value="doctors" className="focus-visible:ring-0">
                        {renderList(doctors, 'doctor', <Stethoscope className="w-8 h-8" />, 'bg-primary')}
                    </TabsContent>

                    <TabsContent value="labs" className="focus-visible:ring-0">
                        {renderList(labs, 'lab', <FlaskConical className="w-8 h-8" />, 'bg-purple-500')}
                    </TabsContent>

                    <TabsContent value="insurance" className="focus-visible:ring-0">
                        {renderList(insurance, 'insurance', <BriefcaseMedical className="w-8 h-8" />, 'bg-teal-500')}
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
