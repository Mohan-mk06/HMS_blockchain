import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            const res = await patientService.getAppointments();
            setAppointments(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        try {
            await patientService.updateAppointmentStatus(id, 'cancelled');
            loadAppointments();
        } catch (e) { console.error(e); }
    };

    if (loading) return <div>Loading appointments...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
                    <p className="text-slate-500">Manage your consultations and visits.</p>
                </div>
                <Button>Book Appointment</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {appointments.length === 0 ? (
                    <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl border">
                        No appointments scheduled.
                    </div>
                ) : (
                    appointments.map(apt => (
                        <Card key={apt._id} className="relative overflow-hidden">
                            {/* Status indicator bar */}
                            <div className={`absolute top-0 left-0 w-1 h-full ${apt.status === 'scheduled' ? 'bg-blue-500' :
                                    apt.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                                }`} />

                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <CardTitle className="text-lg">Dr. {apt.doctorId?.name}</CardTitle>
                                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                                            apt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {apt.status}
                                    </span>
                                </div>
                                <CardDescription>{apt.doctorId?.specialization || 'General'}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center text-sm text-slate-600">
                                    <CalendarIcon className="w-4 h-4 mr-2" />
                                    {new Date(apt.appointmentDate).toLocaleDateString()}
                                </div>
                                <div className="flex items-center text-sm text-slate-600">
                                    <Clock className="w-4 h-4 mr-2" />
                                    {apt.appointmentTime}
                                </div>
                                <div className="flex items-start text-sm text-slate-600">
                                    <MapPin className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
                                    <span className="truncate">{apt.doctorId?.hospitals?.[0] || 'Clinic'}</span>
                                </div>

                                <div className="pt-4 border-t flex justify-end">
                                    {apt.status === 'scheduled' && (
                                        <Button variant="destructive" size="sm" onClick={() => handleCancel(apt._id)}>
                                            Cancel
                                        </Button>
                                    )}
                                    {apt.status === 'completed' && (
                                        <Button variant="outline" size="sm">
                                            View Record
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
