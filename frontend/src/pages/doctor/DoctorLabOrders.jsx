import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FlaskConical, Plus } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function DoctorLabOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        patientDHID: '',
        testName: '',
        priority: 'normal'
    });

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const res = await doctorService.getLabOrders();
            setOrders(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOrderSubmit = async (e) => {
        e.preventDefault();
        try {
            await doctorService.orderLabTest(formData);
            setIsDialogOpen(false);
            setFormData({ patientDHID: '', testName: '', priority: 'normal' });
            loadOrders();
        } catch (err) {
            console.error("Failed to submit order", err);
        }
    };

    if (loading) return <div>Loading lab orders...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Lab Test Orders</h1>
                    <p className="text-slate-500">Order new lab tests and track their fulfillment status.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Order Lab Test
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Order Lab Test</DialogTitle>
                            <DialogDescription>
                                Create a new lab test order for your patient. The patient will choose a laboratory to fulfill it.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleOrderSubmit} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Patient DHID</Label>
                                <Input
                                    placeholder="DHID-2026-..."
                                    value={formData.patientDHID}
                                    onChange={(e) => setFormData({ ...formData, patientDHID: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Test Name</Label>
                                <Input
                                    placeholder="e.g. Complete Blood Count (CBC)"
                                    value={formData.testName}
                                    onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
                                    required
                                />
                            </div>
                            {/* Select component would be better for Priority, skipping for simplicity */}
                            <div className="space-y-2">
                                <Label>Priority</Label>
                                <Input
                                    placeholder="normal or urgent"
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">Submit Order</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {orders.length === 0 ? (
                    <Card className="col-span-full p-12 text-center text-slate-500">
                        No lab test orders placed.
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
                                <CardDescription className="pt-2 font-mono text-xs">Patient: {order.patientDHID}</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-4 space-y-3">
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Ordered On</span>
                                    <span className="font-medium text-slate-800">{new Date(order.createdAt).toLocaleDateString()}</span>
                                </div>
                                {order.labId && (
                                    <div className="flex justify-between text-sm text-slate-600">
                                        <span>Assigned Lab</span>
                                        <span className="font-medium text-slate-800">{order.labId.labName || 'Selected Lab'}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
