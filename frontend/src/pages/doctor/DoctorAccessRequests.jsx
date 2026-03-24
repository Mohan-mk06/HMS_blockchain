import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';

export default function DoctorAccessRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const res = await doctorService.getAccessRequests();
            setRequests(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading requests...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Access Requests</h1>
                    <p className="text-slate-500">Track the status of your data access requests to patients.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {requests.length === 0 ? (
                    <Card className="p-12 text-center text-slate-500">
                        No access requests sent recently.
                    </Card>
                ) : (
                    requests.map(req => {
                        const isPending = req.status === 'pending';
                        const isApproved = req.status === 'approved';

                        return (
                            <Card key={req._id} className={`overflow-hidden border-l-4 ${isPending ? 'border-l-amber-500' : isApproved ? 'border-l-green-500' : 'border-l-red-500'
                                }`}>
                                <div className="flex flex-col sm:flex-row p-4 sm:p-6 gap-4 sm:items-center">
                                    <div className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 ${isPending ? 'bg-amber-100' : isApproved ? 'bg-green-100' : 'bg-red-100'
                                        }`}>
                                        {isPending ? <ShieldAlert className="h-6 w-6 text-amber-600" /> :
                                            isApproved ? <ShieldCheck className="h-6 w-6 text-green-600" /> :
                                                <ShieldX className="h-6 w-6 text-red-600" />}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold truncate capitalize">
                                            Patient DHID: {req.patientDHID}
                                        </h3>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Requested scope: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">{req.recordScope}</span>
                                        </p>
                                        {isApproved && req.expiresAt && (
                                            <p className="text-xs text-green-600 mt-2 font-medium">
                                                Access valid until: {new Date(req.expiresAt).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="shrink-0 flex sm:flex-col gap-2 mt-4 sm:mt-0 items-end">
                                        <span className={`text-sm font-medium capitalize px-3 py-1 rounded-full ${isPending ? 'bg-amber-100 text-amber-700' :
                                                isApproved ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {req.status}
                                        </span>
                                        <div className="text-xs text-slate-400 mt-1">
                                            Sent on {new Date(req.createdAt).toLocaleDateString()}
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
