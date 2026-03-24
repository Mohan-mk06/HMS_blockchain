import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pill, CheckCircle, XCircle } from 'lucide-react';

export default function MedicineConfirmations() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = async () => {
        try {
            const res = await patientService.getMedicineConfirmations();
            setItems(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id, status) => {
        try {
            await patientService.respondToMedicineConfirmation(id, status);
            loadItems();
        } catch (e) {
            console.error(e);
            alert('Failed to update confirmation');
        }
    };

    if (loading) return <div>Loading medicine confirmations...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Medicine Confirmations</h1>
                    <p className="text-slate-500">Confirm receipt of medicines distributed to you during health camps.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {items.length === 0 ? (
                    <Card className="p-12 text-center text-slate-500">
                        No pending medicine confirmations.
                    </Card>
                ) : (
                    items.map(item => {
                        const isPending = item.status === 'pending_confirmation';
                        const isConfirmed = item.status === 'confirmed';

                        return (
                            <Card key={item._id} className="overflow-hidden">
                                <div className="flex flex-col sm:flex-row p-4 sm:p-6 gap-4 sm:items-center">
                                    <div className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 ${isPending ? 'bg-amber-100' : isConfirmed ? 'bg-green-100' : 'bg-red-100'
                                        }`}>
                                        {isPending ? <Pill className="h-6 w-6 text-amber-600" /> :
                                            isConfirmed ? <CheckCircle className="h-6 w-6 text-green-600" /> :
                                                <XCircle className="h-6 w-6 text-red-600" />}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold truncate capitalize">
                                            {item.medicineName}
                                        </h3>
                                        <div className="flex flex-col sm:flex-row sm:items-center text-sm text-slate-500 gap-x-4 gap-y-1 mt-1">
                                            <span>Quantity: <span className="font-semibold text-slate-700">{item.quantity}</span></span>
                                            <span className="hidden sm:inline">•</span>
                                            <span>Distributed By: {item.distributedBy}</span>
                                        </div>
                                        {item.campId && (
                                            <div className="text-xs text-slate-400 mt-2 truncate">
                                                Camp: {item.campId.campName || 'Unknown Camp'}
                                            </div>
                                        )}
                                    </div>

                                    <div className="shrink-0 flex sm:flex-col gap-2 mt-4 sm:mt-0 items-end">
                                        {isPending ? (
                                            <>
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full sm:w-auto" onClick={() => handleRespond(item._id, 'confirmed')}>
                                                    Confirm Receipt
                                                </Button>
                                                <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 w-full sm:w-auto" onClick={() => handleRespond(item._id, 'rejected')}>
                                                    Not Received
                                                </Button>
                                            </>
                                        ) : (
                                            <span className={`text-sm font-medium capitalize px-3 py-1 rounded-full ${isConfirmed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {item.status.replace('_', ' ')}
                                            </span>
                                        )}
                                        {!isPending && (
                                            <div className="text-xs text-slate-400 mt-1">
                                                Updated on {new Date(item.updatedAt).toLocaleDateString()}
                                            </div>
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
