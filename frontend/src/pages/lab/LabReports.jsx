import { useState, useEffect } from 'react';
import { labService } from '../../services/labService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, CheckCircle, Activity, Search, Calendar, User, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '../../services/api';

export default function LabReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReports();
    }, []);

    const loadReports = async () => {
        try {
            const res = await labService.getReports();
            setReports(res.data.data);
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
                <div className="grid gap-6 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-40 rounded-3xl" />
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
                    <div className="flex items-center gap-2 text-success">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest text-success/70">Archival Records</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Completed Reports</h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        A finalized history of diagnostic results securely committed to the medical distributed ledger.
                    </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 p-4 px-8 rounded-3xl flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Storage Node</p>
                        <p className="text-sm font-black text-slate-900">IPFS_OPTIMIZED</p>
                    </div>
                    <div className="p-2.5 bg-success/10 rounded-xl">
                        <ShieldCheck className="w-5 h-5 text-success" />
                    </div>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {reports.length === 0 ? (
                    <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 grayscale">
                        <Search className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-300">No Finalized Data</h3>
                        <p className="text-slate-400 font-medium italic mt-2">Reports will appear here once analysis is uploaded.</p>
                    </div>
                ) : (
                    reports.map(report => (
                        <Card key={report._id} className="group relative overflow-hidden rounded-[2.5rem] border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 hover:translate-y-[-4px]">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-success/5 rounded-full -mr-12 -mt-12 group-hover:bg-success/10 transition-colors"></div>

                            <CardHeader className="p-8 pb-4">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="h-12 w-12 rounded-2xl bg-success/10 flex items-center justify-center">
                                        <FileText className="h-6 w-6 text-success" />
                                    </div>
                                    <Badge variant="ghost" className="text-[10px] font-black uppercase text-success bg-success/5 border-none">
                                        FINALIZED
                                    </Badge>
                                </div>
                                <CardTitle className="text-xl font-black text-slate-900 truncate tracking-tight capitalize">{report.testName}</CardTitle>
                                <CardDescription className="flex items-center gap-1.5 font-bold text-slate-400">
                                    <User className="w-3 h-3" /> {report.patientDHID}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="p-8 pt-4">
                                <div className="flex items-center justify-between py-4 border-y border-slate-50 mb-6">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Logged On</span>
                                        <span className="text-sm font-bold text-slate-600 flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {new Date(report.updatedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="h-8 w-8 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm">
                                        <Activity className="w-4 h-4 text-primary" />
                                    </div>
                                </div>

                                <Button
                                    variant="outline"
                                    className="w-full h-12 rounded-2xl text-success border-success/20 hover:bg-success/5 hover:border-success/40 font-black gap-2 transition-all"
                                    onClick={() => downloadReport(report.reportRecordId, report.testName)}
                                >
                                    <Download className="w-4 h-4" /> Download Result
                                </Button>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
