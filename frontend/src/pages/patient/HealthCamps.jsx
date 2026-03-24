import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tent, Calendar, Users, Pill, MapPin } from 'lucide-react';

export default function HealthCamps() {
    const [camps, setCamps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        loadCamps();
    }, []);

    const loadCamps = async () => {
        try {
            const res = await patientService.getHealthCamps();
            setCamps(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (campId) => {
        setActionLoading(campId);
        try {
            await patientService.registerForCamp(campId);
            loadCamps();
        } catch (err) {
            console.error("Failed to register", err);
            alert(err.response?.data?.message || "Registration failed");
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <div>Loading health camps...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Government Health Camps</h1>
                    <p className="text-slate-500">Discover and register for free health camps in your region.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {camps.length === 0 ? (
                    <Card className="col-span-full p-12 text-center text-slate-500">
                        No upcoming health camps in your area.
                    </Card>
                ) : (
                    camps.map(camp => {
                        const isRegistered = camp.registrations && camp.registrations.some(r => r.patientDHID === "DHID..."); // Real logic would check actual DHID from auth context, or backend handles it via a flag
                        // For now we assume backend doesn't send a simple boolean, so we just show the button if it's active
                        const isFull = camp.registrations?.length >= camp.capacity;
                        const isPast = new Date(camp.date) < new Date();

                        return (
                            <Card key={camp._id} className={`overflow-hidden flex flex-col ${isPast ? 'opacity-60' : ''}`}>
                                <div className="h-32 bg-slate-200 relative">
                                    {/* Placeholder for camp image map */}
                                    <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                                        <MapPin className="w-10 h-10" />
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white/90 px-2.5 py-1 rounded-full text-xs font-bold text-slate-700 shadow flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(camp.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </div>
                                </div>

                                <CardHeader className="pb-3">
                                    <CardTitle>{camp.campName}</CardTitle>
                                    <CardDescription className="flex items-center pt-1 gap-1 text-primary font-medium">
                                        <Tent className="w-4 h-4" /> {camp.treatmentType} Camp
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="flex-1 space-y-4">
                                    <div className="space-y-2 text-sm text-slate-600">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                            <span className="leading-snug">{camp.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 shrink-0" />
                                            <span>{camp.registrations?.length || 0} / {camp.capacity} Registered</span>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <Pill className="w-4 h-4 mt-0.5 shrink-0" />
                                            <span className="leading-snug line-clamp-2">
                                                Medicines: {camp.medicinesAvailable.join(', ')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t mt-auto">
                                        {isPast ? (
                                            <Button variant="outline" className="w-full" disabled>Event Ended</Button>
                                        ) : (
                                            <Button
                                                className="w-full"
                                                disabled={isFull || actionLoading === camp._id}
                                                onClick={() => handleRegister(camp._id)}
                                            >
                                                {actionLoading === camp._id ? 'Registering...' :
                                                    isFull ? 'Camp Full' : 'Register Now'}
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>
        </div>
    );
}
