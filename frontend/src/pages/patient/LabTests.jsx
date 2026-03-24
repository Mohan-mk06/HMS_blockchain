import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FlaskConical, MapPin, Calendar, Clock } from 'lucide-react';

export default function LabTests() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Simulated static labs for the selection dialog
    const testLabs = [
        { id: '65eef7d8b8e3a2b1c4d5e6f1', name: 'City Central Diagnostics' },
        { id: '65eef7d8b8e3a2b1c4d5e6f2', name: 'Apex Labs' }
    ];

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const res = await patientService.getLabOrders();
            setOrders(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const selectLab = async (orderId, labId) => {
        try {
            // Defaulting dates for demo
            const tmr = new Date();
            tmr.setDate(tmr.getDate() + 1);

            await patientService.selectLabForOrder(orderId, {
                labId,
                appointmentDate: tmr.toISOString(),
                appointmentTime: '10:00 AM'
            });
            loadOrders();
        } catch (e) { console.error(e); }
    };

    if (loading) return <div>Loading lab orders...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Lab Tests</h1>
                    <p className="text-slate-500">Manage lab orders from your doctors and view results.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {orders.length === 0 ? (
                    <Card className="col-span-full p-12 text-center text-slate-500">
                        No lab orders found.
                    </Card>
                ) : (
                    orders.map(order => (
                        <Card key={order._id} className="overflow-hidden">
                            <CardHeader className="bg-slate-50 border-b pb-4">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <FlaskConical className="w-5 h-5 text-purple-600" />
                                        <CardTitle className="text-lg">{order.testName}</CardTitle>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            order.status === 'pending_lab_selection' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {order.status.replace(/_/g, ' ')}
                                    </span>
                                </div>
                                <CardDescription className="pt-2">Ordered by: Dr. {order.doctorId?.name}</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-4 space-y-3">
                                {order.status === 'pending_lab_selection' ? (
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-slate-700 mb-2">Select a Laboratory:</p>
                                        {testLabs.map(lab => (
                                            <div key={lab.id} className="flex justify-between items-center p-2 border rounded-md hover:border-primary transition-colors">
                                                <span className="text-sm">{lab.name}</span>
                                                <Button size="sm" variant="secondary" onClick={() => selectLab(order._id, lab.id)}>Select</Button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <>
                                        {order.labId && (
                                            <div className="flex items-start text-sm text-slate-600">
                                                <MapPin className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
                                                <span>{order.labId.labName || 'Selected Lab'}</span>
                                            </div>
                                        )}
                                        {order.appointmentDate && (
                                            <>
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <Calendar className="w-4 h-4 mr-2" />
                                                    {new Date(order.appointmentDate).toLocaleDateString()}
                                                </div>
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <Clock className="w-4 h-4 mr-2" />
                                                    {order.appointmentTime}
                                                </div>
                                            </>
                                        )}

                                        {order.status === 'completed' && order.reportRecordId && (
                                            <div className="pt-2 mt-2 border-t">
                                                <Button variant="outline" className="w-full text-purple-700 border-purple-200 hover:bg-purple-50">
                                                    View Report
                                                </Button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
