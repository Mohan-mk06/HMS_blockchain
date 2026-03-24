import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            const res = await doctorService.getAppointments();
            setAppointments(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await doctorService.updateAppointmentStatus(id, status);
            loadAppointments();
        } catch (e) {
            console.error(e);
            alert('Failed to update status');
        }
    };

    if (loading) return <div>Loading appointments...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
                    <p className="text-slate-500">Manage your consultation schedule.</p>
                </div>
                {/* Button to open availability settings dialog could go here */}
            </div>

            <div className="grid gap-4">
                {appointments.length === 0 ? (
                    <Card className="p-12 text-center text-slate-500">
                        No upcoming appointments.
                    </Card>
                ) : (
                    appointments.map(apt => {
                        const isPending = apt.status === 'scheduled';

                        return (
                            <Card key={apt._id} className="overflow-hidden">
                                <div className="flex flex-col sm:flex-row p-4 sm:p-6 gap-4 sm:items-center">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold truncate capitalize">
                                            Patient: {apt.patientDHID}
                                        </h3>
                                        <div className="flex items-center text-sm text-slate-500 mt-2 gap-4">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(apt.date).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {apt.time}
                                            </div>
                                        </div>
                                        {apt.reason && (
                                            <p className="text-sm mt-2 text-slate-600">
                                                Reason: <span className="italic">{apt.reason}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="shrink-0 flex sm:flex-col gap-2 mt-4 sm:mt-0 items-end">
                                        {isPending ? (
                                            <>
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full sm:w-auto" onClick={() => handleStatusUpdate(apt._id, 'completed')}>
                                                    Mark Completed
                                                </Button>
                                                <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 w-full sm:w-auto" onClick={() => handleStatusUpdate(apt._id, 'cancelled')}>
                                                    Cancel
                                                </Button>
                                            </>
                                        ) : (
                                            <span className={`text-sm font-medium capitalize flex items-center gap-1 px-3 py-1 rounded-full ${apt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {apt.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                                {apt.status}
                                            </span>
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
