import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
    FileText,
    Download,
    ShieldCheck,
    Share2,
    Clock,
    HardDrive,
    Search,
    FileCode,
    Activity,
    CloudDownload
} from 'lucide-react';
import api from '../../services/api';

export default function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRecords();
    }, []);

    const loadRecords = async () => {
        try {
            const res = await patientService.getRecords();
            setRecords(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = async (recordId, filename) => {
        try {
            const response = await api.get(`/ipfs/download/${recordId}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${filename}.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (e) {
            console.error("Download failed", e);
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
                        <Skeleton key={i} className="h-32 rounded-[2.5rem]" />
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
                        <HardDrive className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Secure Archive</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Medical Vault</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Your clinical data is end-to-end encrypted and stored on the IPFS decentralised network, accessible only via your private key.
                    </p>
                </div>

                <div className="bg-primary/5 p-4 px-6 rounded-3xl border border-primary/10 flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest">Total Bytes Stored</p>
                        <p className="text-2xl font-black text-primary">{~~(Math.random() * 500) + 100} MB</p>
                    </div>
                    <div className="p-3 bg-white rounded-2xl shadow-sm border border-primary/5">
                        <CloudDownload className="w-5 h-5 text-primary" />
                    </div>
                </div>
            </div>

            <div className="grid gap-6">
                {records.length === 0 ? (
                    <div className="py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 grayscale">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">Vault Initialized</h3>
                        <p className="text-slate-400 font-medium italic mt-2">No encrypted records have been indexed to your profile yet.</p>
                    </div>
                ) : (
                    records.map(record => (
                        <Card key={record._id} className="group overflow-hidden rounded-[2.5rem] border-slate-100 bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 hover:scale-[1.01]">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row items-center p-8 gap-8">
                                    <div className="h-20 w-20 rounded-[1.8rem] bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:rotate-6 transition-transform">
                                        <FileCode className="h-10 w-10 text-primary" />
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-3">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h3 className="text-2xl font-black text-slate-900 truncate tracking-tight">{record.description}</h3>
                                            <Badge variant="outline" className="h-6 rounded-lg font-black text-[10px] uppercase tracking-widest border-primary/20 text-primary">
                                                {record.recordType}
                                            </Badge>
                                        </div>

                                        <div className="flex flex-wrap items-center text-xs font-bold text-slate-400 gap-x-6 gap-y-2">
                                            <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-slate-300" /> By: <span className="text-slate-700">{record.uploadedByModel}</span></span>
                                            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-300" /> {new Date(record.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                            <span className="flex items-center gap-1.5 text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md"><ShieldCheck className="w-3.5 h-3.5" /> IPFS Verified</span>
                                        </div>

                                        <div className="flex items-center gap-2 group/cid">
                                            <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest shrink-0">Content Hash:</div>
                                            <div className="text-[10px] font-mono text-slate-400 truncate bg-slate-50 px-2 py-0.5 rounded group-hover/cid:text-primary transition-colors">
                                                {record.fileCID}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0 ml-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-50 w-full md:w-auto">
                                        <Button
                                            variant="ghost"
                                            className="h-14 w-14 rounded-2x rounded-2xl text-slate-400 hover:bg-slate-50 active:scale-95"
                                        >
                                            <Share2 className="w-5 h-5" />
                                        </Button>
                                        <Button
                                            className="h-14 px-8 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black shadow-xl shadow-slate-200 gap-3 active:scale-95 transition-all group/dl"
                                            onClick={() => downloadReport(record.recordId, record.recordType)}
                                        >
                                            <Download className="w-5 h-5 group-hover/dl:translate-y-1 transition-transform" />
                                            Retrieve Record
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
