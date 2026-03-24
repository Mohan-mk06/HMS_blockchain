import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldAlert, Info, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function EmergencyLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const res = await patientService.getEmergencyLogs();
            setLogs(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading emergency logs...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Emergency Access Logs</h1>
                    <p className="text-slate-500">History of emergency access granted to your health records.</p>
                </div>
            </div>

            <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>What is Emergency Access?</AlertTitle>
                <AlertDescription>
                    In critical medical situations, authorized doctors or hospitals can request emergency access to your records.
                    This access is logged permanently on the blockchain and automatically expires after 6 hours.
                </AlertDescription>
            </Alert>

            <div className="grid gap-4">
                {logs.length === 0 ? (
                    <Card className="p-12 text-center text-slate-500">
                        No emergency access logs found. Your records have not been accessed in an emergency.
                    </Card>
                ) : (
                    logs.map(log => {
                        const accessGrantedAt = new Date(log.accessGrantedAt);
                        const accessExpiresAt = new Date(log.accessExpiresAt);
                        const isExpired = accessExpiresAt < new Date();

                        return (
                            <Card key={log._id} className={`overflow-hidden border-l-4 ${isExpired ? 'border-l-slate-400' : 'border-l-red-500'}`}>
                                <div className="flex flex-col p-4 sm:p-6 gap-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${isExpired ? 'bg-slate-100' : 'bg-red-100'}`}>
                                                <ShieldAlert className={`h-5 w-5 ${isExpired ? 'text-slate-500' : 'text-red-600'}`} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold">{log.hospitalName}</h3>
                                                <p className="text-sm text-slate-500">Doctor Wallet: <span className="font-mono text-xs max-w-[150px] inline-block truncate align-bottom">{log.doctorWallet}</span></p>
                                            </div>
                                        </div>
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium shadow-sm ${isExpired ? 'bg-slate-100 text-slate-600 border border-slate-200' : 'bg-red-500 text-white animate-pulse'
                                            }`}>
                                            {isExpired ? 'Access Expired' : 'Active (6hr Window)'}
                                        </span>
                                    </div>

                                    <div className="bg-slate-50 p-3 rounded-md border text-sm mt-2">
                                        <span className="font-semibold text-slate-700">Declared Reason:</span>
                                        <p className="text-slate-600 mt-1">{log.reason}</p>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 border-t pt-4 text-xs">
                                        <div>
                                            <p className="text-slate-500 mb-1">Approval Mode</p>
                                            <p className="font-semibold capitalize text-slate-700 flex items-center gap-1">
                                                {log.approvalMode}
                                                {log.approvalMode === 'timeout' && (
                                                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded ml-1">Auto-granted</span>
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500 mb-1">Granted At</p>
                                            <p className="font-semibold text-slate-700">{accessGrantedAt.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500 mb-1">Expires At</p>
                                            <p className="font-semibold text-slate-700">{accessExpiresAt.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500 mb-1">Blockchain Record</p>
                                            <a href="#" className="flex items-center gap-1 text-primary hover:underline font-medium">
                                                View Event <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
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
