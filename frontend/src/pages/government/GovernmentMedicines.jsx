import { useState, useEffect } from 'react';
import { governmentService } from '../../services/governmentService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pill, CheckCircle, Clock } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function GovernmentMedicines() {
    const [distributions, setDistributions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        patientDHID: '',
        campId: '', // Optional
        medicineName: '',
        quantity: ''
    });

    useEffect(() => {
        loadDistributions();
    }, []);

    const loadDistributions = async () => {
        try {
            const res = await governmentService.getDistributions();
            setDistributions(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                ...formData,
                quantity: parseInt(formData.quantity)
            };
            await governmentService.recordDistribution(payload);
            setIsDialogOpen(false);
            setFormData({ patientDHID: '', campId: '', medicineName: '', quantity: '' });
            loadDistributions();
        } catch (err) {
            console.error("Failed to record distribution", err);
            alert(err.response?.data?.message || 'Failed to record distribution');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading medicine distribution records...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Medicine Distribution</h1>
                    <p className="text-slate-500">Log subsidised drug handouts. Patients must confirm receipt.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
                            <Pill className="w-4 h-4" /> Record Handout
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Log Medicine Distribution</DialogTitle>
                            <DialogDescription>
                                Create a new distribution record. The patient will verify this, logging it to the ClaimAuditContract.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-4">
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
                                <Label>Medicine Name</Label>
                                <Input
                                    placeholder="e.g. Paracetamol 500mg"
                                    value={formData.medicineName}
                                    onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Quantity Delivered</Label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2 mt-4 pt-4 border-t">
                                <Label className="text-slate-500">Related Camp ID (Optional)</Label>
                                <Input
                                    placeholder="MongoDB ID of the Health Camp"
                                    value={formData.campId}
                                    onChange={(e) => setFormData({ ...formData, campId: e.target.value })}
                                />
                            </div>
                            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={submitting}>
                                {submitting ? 'Recording...' : 'Record Issue'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Distribution Logs</CardTitle>
                    <CardDescription>Recent handouts and their confirmation statuses.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                                <tr>
                                    <th className="px-4 py-3">Medicine</th>
                                    <th className="px-4 py-3">Qty</th>
                                    <th className="px-4 py-3">Patient DHID</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {distributions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8 text-slate-500">No distribution records found.</td>
                                    </tr>
                                ) : distributions.map(item => (
                                    <tr key={item._id} className="border-b hover:bg-slate-50/50">
                                        <td className="px-4 py-3 font-medium text-indigo-700">{item.medicineName}</td>
                                        <td className="px-4 py-3">{item.quantity}</td>
                                        <td className="px-4 py-3 font-mono text-xs">{item.patientDHID}</td>
                                        <td className="px-4 py-3 text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                                        <td className="px-4 py-3 text-right">
                                            {item.status === 'confirmed' ? (
                                                <span className="inline-flex items-center gap-1 text-green-700 bg-green-100 px-2 py-1 rounded-full text-xs font-semibold">
                                                    <CheckCircle className="w-3 h-3" /> Confirmed
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-100 px-2 py-1 rounded-full text-xs font-semibold">
                                                    <Clock className="w-3 h-3" /> Pending Verify
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
