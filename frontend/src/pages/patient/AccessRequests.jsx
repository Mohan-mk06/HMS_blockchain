import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

export default function AccessRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const res = await patientService.getAccessRequests();
            setRequests(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id, status, days) => {
        try {
            await patientService.respondToAccessRequest(id, status, days);
            loadRequests();
        } catch (e) { console.error(e); }
    };

    if (loading) return <div>Loading access requests...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Access Requests</h1>
                    <p className="text-slate-500">Manage permissions for doctors and institutions to view your records.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {requests.length === 0 ? (
                    <Card className="p-12 text-center text-slate-500">
                        No pending access requests.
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
                                            {req.requesterRole} Access Request
                                        </h3>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Requested scope: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">{req.recordScope}</span>
                                        </p>
                                        <div className="text-xs text-slate-400 mt-2 font-mono truncate">
                                            Requester Wallet: {req.requesterWallet}
                                        </div>
                                    </div>

                                    <div className="shrink-0 flex sm:flex-col gap-2 mt-4 sm:mt-0">
                                        {isPending && (
                                            <>
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleRespond(req._id, 'approved', 7)}>
                                                    Approve (7 Days)
                                                </Button>
                                                <Button size="sm" variant="destructive" onClick={() => handleRespond(req._id, 'rejected')}>
                                                    Reject
                                                </Button>
                                            </>
                                        )}
                                        {isApproved && (
                                            <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleRespond(req._id, 'revoked')}>
                                                Revoke Access
                                            </Button>
                                        )}
                                        {!isPending && !isApproved && (
                                            <span className="text-sm font-medium text-slate-500 capitalize">{req.status}</span>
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
