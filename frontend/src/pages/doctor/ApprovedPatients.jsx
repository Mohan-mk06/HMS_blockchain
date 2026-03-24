import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, FileText, ChevronRight } from 'lucide-react';

export default function ApprovedPatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async () => {
        try {
            const res = await doctorService.getApprovedPatients();
            setPatients(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading approved patients...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Accessible Patients</h1>
                    <p className="text-slate-500">Patients who have granted you access to their medical records.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {patients.length === 0 ? (
                    <Card className="col-span-full p-12 text-center text-slate-500">
                        No patients currently accessible.
                    </Card>
                ) : (
                    patients.map(patient => (
                        <Card key={patient._id} className="overflow-hidden hover:shadow-md transition-shadow">
                            <CardHeader className="bg-slate-50 border-b pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 text-blue-600 bg-blue-100 rounded-full flex justify-center items-center shrink-0">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base truncate" title={patient.patientDHID}>
                                            {patient.patientDHID}
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Scope: {patient.recordScope}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="pt-4 space-y-4">
                                <div className="text-xs text-slate-500 flex justify-between">
                                    <span>Access Granted</span>
                                    <span className="font-medium text-slate-700">{new Date(patient.updatedAt).toLocaleDateString()}</span>
                                </div>
                                <div className="text-xs text-slate-500 flex justify-between">
                                    <span>Expires</span>
                                    <span className="font-medium text-green-600">{new Date(patient.expiresAt).toLocaleDateString()}</span>
                                </div>

                                <div className="pt-4 border-t gap-2 flex flex-col">
                                    <Button variant="outline" className="w-full justify-between" size="sm">
                                        View Health Summary <ChevronRight className="w-4 h-4 text-slate-400" />
                                    </Button>
                                    <Button variant="outline" className="w-full justify-between" size="sm">
                                        View Records <FileText className="w-4 h-4 text-slate-400" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
