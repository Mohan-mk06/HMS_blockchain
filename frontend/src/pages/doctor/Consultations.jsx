import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
    FilePlus,
    FileText,
    Upload,
    Stethoscope,
    User,
    ClipboardList,
    Pill,
    Clock,
    Search,
    Plus,
    Activity,
    ShieldCheck,
    ArrowRight,
    Paperclip,
    Loader2
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function Consultations() {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        patientDHID: '',
        description: '',
        diagnosis: '',
        prescription: ''
    });
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        loadConsultations();
    }, []);

    const loadConsultations = async () => {
        try {
            const res = await doctorService.getConsultations();
            setConsultations(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleConsultSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('patientDHID', formData.patientDHID);
            payload.append('description', formData.description);
            payload.append('diagnosis', formData.diagnosis);
            payload.append('prescription', formData.prescription);
            if (selectedFile) {
                payload.append('file', selectedFile);
            }

            await doctorService.createConsultation(payload);
            setIsDialogOpen(false);
            setFormData({ patientDHID: '', description: '', diagnosis: '', prescription: '' });
            setSelectedFile(null);
            loadConsultations();
        } catch (err) {
            console.error("Failed to submit consultation", err);
        } finally {
            setSubmitting(false);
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
                        <Stethoscope className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Clinical Operations</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Clinical Logbook</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Document patient encounters with verifiable blockchain descriptors and secure diagnostic attachments.
                    </p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="h-14 px-8 rounded-2xl bg-primary hover:bg-teal-700 text-white font-black shadow-xl shadow-primary/20 gap-2 active:scale-95 transition-transform group">
                            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> New Clinical Record
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-w-3xl">
                        <div className="relative p-10 bg-white">
                            <DialogHeader>
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                                    <ClipboardList className="h-7 w-7 text-primary" />
                                </div>
                                <DialogTitle className="text-2xl font-black text-slate-900 tracking-tight">Consultation Enrollment</DialogTitle>
                                <DialogDescription className="text-slate-500 font-bold italic">
                                    Committing clinical findings and prescriptions to the patient's decentralised health ledger.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleConsultSubmit} className="space-y-6 pt-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Patient Identity (DHID)</Label>
                                        <div className="relative group">
                                            <Input
                                                placeholder="DHID-2026-X..."
                                                value={formData.patientDHID}
                                                onChange={(e) => setFormData({ ...formData, patientDHID: e.target.value })}
                                                required
                                                className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-bold"
                                            />
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 transition-colors group-focus-within:text-primary" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Encounter Type</Label>
                                        <Input
                                            placeholder="e.g. Diagnostic Review"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            required
                                            className="h-14 px-6 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Clinical Findings</Label>
                                        <Textarea
                                            placeholder="Document specific observations..."
                                            value={formData.diagnosis}
                                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                            className="min-h-[120px] rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-medium p-6"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Prescription Layout</Label>
                                        <Textarea
                                            placeholder="Medications and titration protocols..."
                                            value={formData.prescription}
                                            onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
                                            className="min-h-[120px] rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:border-primary transition-all font-medium p-6"
                                        />
                                    </div>
                                </div>

                                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <Paperclip className="w-3.5 h-3.5" /> Evidence Attachment
                                        </Label>
                                        <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">AES-256 SECURED</span>
                                    </div>
                                    <Input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="h-14 cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-primary file:text-white hover:file:bg-teal-700 bg-white rounded-2xl border-slate-200"
                                    />
                                    <p className="text-[10px] text-slate-400 font-bold italic px-2">Clinical documents are encrypted before network commitment.</p>
                                </div>

                                <div className="pt-4 flex flex-col md:flex-row gap-3">
                                    <Button type="submit" disabled={submitting} className="h-14 flex-1 rounded-2xl bg-primary hover:bg-teal-700 text-white font-black shadow-xl shadow-primary/20 transform transition-all active:scale-95 group">
                                        {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                        {submitting ? "Encrypting & Commit..." : "Finalize & Seal Record"}
                                        {!submitting && <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />}
                                    </Button>
                                    <Button type="button" variant="ghost" className="h-14 rounded-xl text-slate-400 font-bold" onClick={() => setIsDialogOpen(false)}>Abort Encounter</Button>
                                </div>
                            </form>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {consultations.length === 0 ? (
                    <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 grayscale">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">Journal Empty</h3>
                        <p className="text-slate-400 font-medium italic mt-2">No encounters have been logged in your clinical portal.</p>
                    </div>
                ) : (
                    consultations.map(consult => (
                        <Card key={consult._id} className="group relative overflow-hidden rounded-[2.5rem] border-slate-100 bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 hover:translate-y-[-4px]">
                            <div className="bg-slate-50/50 p-8 border-b border-slate-50">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center shrink-0">
                                            <ClipboardList className="h-7 w-7 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900 tracking-tight leading-tight">{consult.description}</h3>
                                            <p className="text-xs font-bold text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                                                <User className="w-3 h-3 text-slate-300" /> {consult.patientDHID}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="ghost" className="h-8 px-4 rounded-full bg-primary/5 text-primary border-none flex items-center gap-2 font-black text-[10px] uppercase tracking-widest">
                                        <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED
                                    </Badge>
                                </div>
                            </div>

                            <CardContent className="p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <Activity className="w-3.5 h-3.5 text-primary" /> Findings
                                        </p>
                                        <p className="text-sm text-slate-700 font-medium leading-relaxed">{consult.diagnosis || 'No diagnosis committed'}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <Pill className="w-3.5 h-3.5 text-success" /> Protocol
                                        </p>
                                        <p className="text-sm text-slate-700 font-medium leading-relaxed">{consult.prescription || 'No medications listed'}</p>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                                    <div className="flex items-center gap-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 opacity-50" /> {new Date(consult.date).toLocaleDateString()}</span>
                                        <span>•</span>
                                        <span>{consult.time}</span>
                                    </div>
                                    {consult.recordId && (
                                        <Badge variant="outline" className="h-8 px-3 rounded-xl font-bold border-teal-100 text-teal-600 gap-2 bg-teal-50">
                                            <Paperclip className="w-3.5 h-3.5" /> Encrypted Attachment
                                        </Badge>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
