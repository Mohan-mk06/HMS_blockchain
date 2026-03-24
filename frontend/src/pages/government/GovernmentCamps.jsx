import { useState, useEffect } from 'react';
import { governmentService } from '../../services/governmentService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tent, Plus, MapPin, Calendar, Users, BriefcaseMedical, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function GovernmentCamps() {
    const [camps, setCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        campName: '',
        treatmentType: '',
        location: '',
        date: '',
        capacity: '',
        medicinesAvailable: ''
    });

    useEffect(() => {
        loadCamps();
    }, []);

    const loadCamps = async () => {
        try {
            const res = await governmentService.getCamps();
            setCamps(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                ...formData,
                medicinesAvailable: formData.medicinesAvailable.split(',').map(m => m.trim()),
                capacity: parseInt(formData.capacity)
            };
            await governmentService.createCamp(payload);
            setIsDialogOpen(false);
            setFormData({ campName: '', treatmentType: '', location: '', date: '', capacity: '', medicinesAvailable: '' });
            loadCamps();
        } catch (err) {
            console.error("Failed to create camp", err);
            alert(err.response?.data?.message || 'Failed to organize health camp');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-4 w-96" />
                    </div>
                    <Skeleton className="h-11 w-40 rounded-xl" />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-[240px] rounded-3xl" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <Tent className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Community Outreach</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Public Health Camps</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Design and deploy regional medical initiatives. Automated alerts are dispatched to citizens within the specified block.
                    </p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="h-12 px-8 rounded-2xl shadow-xl shadow-primary/20 gap-2 font-bold transform transition-transform active:scale-95">
                            <Plus className="w-5 h-5" /> Schedule New Camp
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md rounded-3xl p-8 border-none shadow-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black text-slate-900">Initiate Health Camp</DialogTitle>
                            <DialogDescription className="font-medium text-slate-500">
                                This will broadcast an alert to all registered citizens in the targeted region.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateSubmit} className="space-y-6 pt-4">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Official Camp Designation</Label>
                                <Input
                                    className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                    placeholder="e.g. Regional Pediatric Drive 2026"
                                    value={formData.campName}
                                    onChange={(e) => setFormData({ ...formData, campName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Treatment Vertical</Label>
                                    <Input
                                        className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                        placeholder="e.g. Vaccination"
                                        value={formData.treatmentType}
                                        onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Target capacity</Label>
                                    <Input
                                        className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                        type="number"
                                        placeholder="500"
                                        value={formData.capacity}
                                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Deployment Location</Label>
                                <Input
                                    className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                    placeholder="e.g. Block A Community Center"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Deployment Date</Label>
                                <Input
                                    className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Medical Supplies (Inventory Tags)</Label>
                                <Input
                                    className="h-12 bg-slate-50 border-slate-100 rounded-xl focus-visible:ring-primary/20 font-medium"
                                    placeholder="Paracetamol, Amoxicillin, Vax-A..."
                                    value={formData.medicinesAvailable}
                                    onChange={(e) => setFormData({ ...formData, medicinesAvailable: e.target.value })}
                                />
                            </div>
                            <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold shadow-xl shadow-primary/20" disabled={submitting}>
                                {submitting ? <Activity className="w-5 h-5 animate-spin mr-2" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
                                {submitting ? 'Initializing...' : 'Authorize & Launch Camp'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {camps.length === 0 ? (
                    <div className="col-span-full py-24 text-center bg-white rounded-[2rem] border border-dashed border-slate-200">
                        <Info className="w-16 h-16 text-slate-100 mx-auto mb-4" />
                        <h3 className="text-xl font-black text-slate-400">Zero Active Initiatives</h3>
                        <p className="text-slate-400 font-medium italic mt-2">No regional health camps are currently in the queue.</p>
                        <Button variant="outline" className="mt-8 rounded-full font-bold" onClick={() => setIsDialogOpen(true)}>Launch Mission</Button>
                    </div>
                ) : (
                    camps.map(camp => {
                        const registrations = camp.registrations?.length || 0;
                        const isUpcoming = new Date(camp.date) > new Date();

                        return (
                            <Card key={camp._id} className="relative overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 rounded-[2rem] border-slate-100">
                                <div className={`absolute top-0 left-0 w-1.5 h-full ${isUpcoming ? 'bg-primary' : 'bg-slate-300'}`}></div>

                                <CardHeader className="p-8 pb-4">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`h-14 w-14 rounded-2xl flex items-center justify-center border transition-colors ${isUpcoming ? 'bg-primary/5 border-primary/10 text-primary' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>
                                                <Tent className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1.5">{camp.campName}</h3>
                                                <Badge variant={isUpcoming ? 'success' : 'outline'} className="font-black">
                                                    {isUpcoming ? 'Active' : 'Archived'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                        <div className="flex flex-col gap-1.5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                <MapPin className="w-3 h-3" /> Location
                                            </span>
                                            <span className="text-sm font-black text-slate-700 truncate">{camp.location}</span>
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                <Calendar className="w-3 h-3" /> Event Date
                                            </span>
                                            <span className="text-sm font-black text-slate-700">
                                                {new Date(camp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="px-8 py-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-500 flex items-center gap-2">
                                                <Users className="w-4 h-4 text-primary/40" /> Citizen Enrolment
                                            </span>
                                            <span className="text-xs font-black text-slate-900">{registrations} / {camp.capacity}</span>
                                        </div>
                                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ${isUpcoming ? 'bg-primary shadow-[0_0_8px_rgba(15,118,110,0.3)]' : 'bg-slate-300'}`}
                                                style={{ width: `${Math.min(100, (registrations / camp.capacity) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </CardContent>

                                <CardFooter className="px-8 pb-8 pt-0">
                                    <Button variant="ghost" className="w-full h-12 rounded-xl border border-slate-100 hover:bg-primary/5 hover:text-primary hover:border-primary/20 font-bold group">
                                        Manage Initiative <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}
