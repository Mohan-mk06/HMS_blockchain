import { useState } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle } from 'lucide-react';

export default function DoctorEmergencyAccess() {
    const [formData, setFormData] = useState({
        patientDHID: '',
        reason: '',
        hospitalName: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRequest = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage({ text: '', type: '' });
        try {
            await doctorService.requestEmergencyAccess(formData);
            setMessage({ text: 'Emergency access request submitted. Awaiting secondary approval or timeout.', type: 'success' });
            setFormData({ patientDHID: '', reason: '', hospitalName: '' });
        } catch (err) {
            console.error(err);
            setMessage({ text: err.response?.data?.message || 'Failed to request emergency access', type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-red-600 flex items-center gap-2">
                    <AlertTriangle className="w-8 h-8" />
                    Emergency Access
                </h1>
                <p className="text-slate-500 mt-2">
                    Request immediate, temporary access to a patient's medical history in life-threatening situations.
                </p>
            </div>

            <Card className="border-red-200 shadow-sm">
                <CardHeader className="bg-red-50 border-b border-red-100">
                    <CardTitle className="text-red-800">Declare Emergency</CardTitle>
                    <CardDescription className="text-red-600/80">
                        This action is permanently logged on the blockchain. Misuse may result in license revocation.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    {message.text && (
                        <div className={`p-4 mb-6 rounded-md border ${message.type === 'success' ? 'text-green-800 bg-green-50 border-green-200' : 'text-red-800 bg-red-50 border-red-200'}`}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleRequest} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="patientDHID">Patient DHID</Label>
                            <Input
                                id="patientDHID"
                                name="patientDHID"
                                placeholder="DHID-2026-..."
                                value={formData.patientDHID}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hospitalName">Current Hospital / Facility</Label>
                            <Input
                                id="hospitalName"
                                name="hospitalName"
                                placeholder="e.g. City General ER"
                                value={formData.hospitalName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="reason">Clinical Reason for Emergency Access</Label>
                            <Input
                                id="reason"
                                name="reason"
                                placeholder="e.g. Patient unconscious, suspected allergy..."
                                value={formData.reason}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" variant="destructive" className="w-full bg-red-600 hover:bg-red-700" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Request Emergency Override'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
