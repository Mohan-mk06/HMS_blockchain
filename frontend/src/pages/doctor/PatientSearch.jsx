import { useState } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { Search, User, ShieldAlert, CheckCircle, Info, UserSearch, Fingerprint, Loader2, Activity } from 'lucide-react';

export default function PatientSearch() {
    const [dhidQuery, setDhidQuery] = useState('');
    const [patients, setPatients] = useState([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [requestScope, setRequestScope] = useState('');
    const [requestingId, setRequestingId] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!dhidQuery.trim()) return;

        setLoading(true);
        setSearched(true);
        try {
            const res = await doctorService.searchPatients(dhidQuery);
            // The backend searchPatient returns a single object { success: true, data: userOrPatient }
            if (res.data.data) {
                // The backend now returns an array of results
                setPatients(Array.isArray(res.data.data) ? res.data.data : [res.data.data]);
            } else {
                setPatients([]);
            }
        } catch (err) {
            console.error(err);
            setPatients([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestAccess = async (dhid) => {
        try {
            await doctorService.requestAccess({
                patientDHID: dhid,
                recordScope: requestScope || 'full medical history'
            });
            alert('Access request initialized on blockchain.');
            setRequestScope('');
            setRequestingId(null);
        } catch (e) {
            console.error(e);
            alert(e.response?.data?.message || 'Failed to request access');
        }
    };

    return (
        <div className="space-y-10 max-w-5xl mx-auto">
            {/* Header */}
            <div className="text-center space-y-4 py-6">
                <div className="bg-primary/5 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-2 border border-primary/10">
                    <UserSearch className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Global Patient Search</h1>
                <p className="text-slate-500 max-w-lg mx-auto font-medium">
                    Securely identify and request access to patient medical records using their unique Digital Health ID.
                </p>
            </div>

            {/* Search Bar Area */}
            <Card className="p-2 shadow-2xl shadow-primary/5 border-primary/10 rounded-3xl">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="flex-1 relative">
                        <Fingerprint className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" />
                        <Input
                            className="h-14 pl-12 pr-4 bg-slate-50/50 border-none focus-visible:ring-primary/20 rounded-2xl text-lg font-medium"
                            placeholder="Enter Patient DHID (e.g. DHID-XXXX...)"
                            value={dhidQuery}
                            onChange={(e) => setDhidQuery(e.target.value)}
                        />
                    </div>
                    <Button type="submit" disabled={loading} className="h-14 px-8 rounded-2xl shadow-lg shadow-primary/20 gap-2">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-5 h-5" />}
                        <span className="hidden sm:inline">{loading ? 'Searching...' : 'Search Patient'}</span>
                    </Button>
                </form>
            </Card>

            {/* Results Section */}
            {searched && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <h2 className="text-xl font-bold text-slate-900">Search Results</h2>
                        <Badge variant="outline" className="font-bold">{patients.length} records found</Badge>
                    </div>

                    <div className="grid gap-6">
                        {loading ? (
                            <div className="grid gap-6 md:grid-cols-2">
                                <Skeleton className="h-[220px] rounded-3xl" />
                                <Skeleton className="h-[220px] rounded-3xl" />
                            </div>
                        ) : patients.length === 0 ? (
                            <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                                <Info className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-slate-400">No Patient Found</h3>
                                <p className="text-slate-400 text-sm italic">Double check the DHID format and try again.</p>
                            </div>
                        ) : (
                            <div className="grid gap-6 md:grid-cols-2">
                                {patients.map(patient => (
                                    <Card key={patient._id} className="relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

                                        <CardHeader className="relative">
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-14 w-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                                                        <User className="w-6 h-6 text-slate-400" />
                                                    </div>
                                                    <div>
                                                        <CardTitle className="text-xl">{patient.name}</CardTitle>
                                                        <CardDescription className="font-mono text-[10px] font-bold uppercase tracking-widest mt-0.5 text-primary">
                                                            {patient.dhid}
                                                        </CardDescription>
                                                    </div>
                                                </div>
                                                <Badge variant="success">Registered</Badge>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-6">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-3 bg-slate-50 rounded-xl">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Gender</p>
                                                    <p className="text-sm font-bold capitalize text-slate-700">{patient.gender || '—'}</p>
                                                </div>
                                                <div className="p-3 bg-slate-50 rounded-xl">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Est. Age</p>
                                                    <p className="text-sm font-bold text-slate-700">
                                                        {patient.age || '—'}
                                                    </p>
                                                </div>
                                            </div>

                                            <Dialog open={requestingId === patient._id} onOpenChange={(v) => !v && setRequestingId(null)}>
                                                <DialogTrigger asChild>
                                                    <Button variant="outline" className="w-full h-11 rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-bold" onClick={() => setRequestingId(patient._id)}>
                                                        <ShieldAlert className="w-4 h-4 mr-2" />
                                                        Request Emergency Access
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="rounded-3xl max-w-md">
                                                    <DialogHeader>
                                                        <DialogTitle className="text-2xl font-black">Request Record Access</DialogTitle>
                                                        <DialogDescription className="font-medium text-slate-500">
                                                            This request will be logged on the blockchain. The patient will need to approve it from their dashboard.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="py-6 space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Reason / Scope</label>
                                                            <Input
                                                                placeholder="e.g. General Consultation, Surgery Prep..."
                                                                className="h-12 rounded-xl bg-slate-50 border-slate-100"
                                                                value={requestScope}
                                                                onChange={(e) => setRequestScope(e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 border-dashed">
                                                            <p className="text-[10px] text-primary font-bold uppercase flex items-center gap-2">
                                                                <CheckCircle className="w-3 h-3" /> Security Protocol
                                                            </p>
                                                            <p className="text-xs text-primary/70 mt-1 leading-relaxed">
                                                                Your session is digitally signed. Unauthorized access attempts are audited and flagged.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <DialogFooter className="sm:justify-between gap-4">
                                                        <Button variant="ghost" onClick={() => setRequestingId(null)} className="rounded-xl font-bold">Cancel</Button>
                                                        <Button className="rounded-xl font-bold px-8 shadow-xl shadow-primary/10" onClick={() => handleRequestAccess(patient.dhid)}>
                                                            Send Request
                                                        </Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
