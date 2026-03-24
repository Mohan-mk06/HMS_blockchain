import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity, Droplet, AlertCircle, FileText, Calendar, User, ArrowRight, ShieldCheck } from 'lucide-react';

export default function HealthSummary() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const res = await patientService.getHealthSummary();
                setData(res.data.data);
            } catch (err) {
                setError(err.message || "Failed to load summary");
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, []);

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-2xl" />
                    ))}
                </div>
                <div className="grid gap-8 md:grid-cols-2">
                    <Skeleton className="h-[300px] rounded-2xl" />
                    <Skeleton className="h-[300px] rounded-2xl" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-destructive/10 shadow-sm">
                <AlertCircle className="w-12 h-12 text-destructive mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Health Data Unavailable</h3>
                <p className="text-slate-500 max-w-xs text-center mt-1">{error}</p>
                <Button variant="outline" className="mt-6" onClick={() => window.location.reload()}>Try Again</Button>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-400">No Profile Data</h3>
                <p className="text-slate-400 text-sm">Please complete your registration details.</p>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest">Verified health Profile</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Health Summary</h1>
                    <p className="text-slate-500 font-medium">Your medical overview, verified on the blockchain and secured via IPFS.</p>
                </div>
                <Button className="rounded-full shadow-lg shadow-primary/20 gap-2">
                    <FileText className="w-4 h-4" />
                    Export Health Report
                </Button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {/* DHID Card */}
                <Card className="border-l-4 border-l-primary overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center gap-2">
                            <User className="w-3 h-3" /> Digital Health ID
                        </CardDescription>
                        <CardTitle className="text-2xl font-black text-primary font-mono">{data.dhid}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-1.5 mt-2">
                            <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Blockchain Active</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Blood Group */}
                <Card className="border-l-4 border-l-destructive overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center gap-2 text-destructive">
                            <Droplet className="w-3 h-3" /> Blood Group
                        </CardDescription>
                        <CardTitle className="text-3xl font-black">{data.bloodGroup || 'N/A'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">Verified via Lab Results</p>
                    </CardContent>
                </Card>

                {/* Total Records */}
                <Card className="border-l-4 border-l-secondary overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center gap-2 text-secondary">
                            <FileText className="w-3 h-3" /> Medical Records
                        </CardDescription>
                        <CardTitle className="text-3xl font-black">{data.recordsCount}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">Encrypted IPFS Storage</p>
                    </CardContent>
                </Card>

                {/* Chronic Conditions */}
                <Card className="border-l-4 border-l-warning overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center gap-2 text-warning">
                            <AlertCircle className="w-3 h-3" /> Conditions
                        </CardDescription>
                        <CardTitle className="text-3xl font-black">{data.chronicConditions?.length || 0}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">Active Medical Status</p>
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Content Grid */}
            <div className="grid gap-10 md:grid-cols-2">
                {/* Allergies & Conditions */}
                <div className="space-y-6">
                    <Card className="shadow-sm">
                        <CardHeader>
                            <div className="bg-primary/5 w-fit p-2 rounded-xl mb-2">
                                <Activity className="w-5 h-5 text-primary" />
                            </div>
                            <CardTitle>Medical Allergies</CardTitle>
                            <CardDescription>Records of known sensitivities</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {data.allergies?.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {data.allergies.map((a, i) => (
                                        <Badge key={i} variant="destructive">{a}</Badge>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center">
                                    <p className="text-sm font-medium text-slate-400 italic">No known allergies registered.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader>
                            <div className="bg-warning/5 w-fit p-2 rounded-xl mb-2">
                                <AlertCircle className="w-5 h-5 text-warning" />
                            </div>
                            <CardTitle>Chronic Conditions</CardTitle>
                            <CardDescription>Verified ongoing health monitoring</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {data.chronicConditions?.length > 0 ? (
                                    data.chronicConditions.map((c, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 font-medium text-sm">
                                            {c}
                                            <Badge variant="warning">Ongoing</Badge>
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center">
                                        <p className="text-sm font-medium text-slate-400 italic">No chronic conditions recorded.</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Appointments */}
                <Card className="shadow-sm flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <div className="bg-secondary/5 w-fit p-2 rounded-xl mb-2">
                                <Calendar className="w-5 h-5 text-secondary" />
                            </div>
                            <CardTitle>Consultation Timeline</CardTitle>
                            <CardDescription>Recent medical professional visits</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" className="text-secondary font-bold hover:bg-secondary/5">View All</Button>
                    </CardHeader>
                    <CardContent className="flex-1">
                        {data.recentAppointments?.length > 0 ? (
                            <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                                {data.recentAppointments.map((apt) => (
                                    <div key={apt._id} className="relative flex items-center justify-between pl-10">
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm">
                                            <User className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-slate-900">Dr. {apt.doctorId?.name}</p>
                                            <p className="text-xs text-slate-400 font-medium italic">{apt.reason}</p>
                                            <p className="text-[10px] text-primary font-black uppercase tracking-tighter mt-0.5">
                                                {new Date(apt.appointmentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <Badge variant={apt.status === 'completed' ? 'success' : 'secondary'}>
                                            {apt.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center p-10 text-center border border-dashed border-slate-200 rounded-3xl bg-slate-50">
                                <Calendar className="w-10 h-10 text-slate-200 mb-4" />
                                <p className="text-sm font-bold text-slate-400">No scheduled appointments</p>
                                <Button size="sm" variant="outline" className="mt-4 rounded-full">Book Appointment</Button>
                            </div>
                        )}
                    </CardContent>
                    {data.recentAppointments?.length > 0 && (
                        <CardFooter>
                            <Button variant="ghost" className="w-full text-xs font-bold text-slate-400 hover:text-primary group">
                                View History <ArrowRight className="w-3.5 h-3.5 ml-2 transition-transform group-hover:translate-x-1" />
                            </Button>
                        </CardFooter>
                    )}
                </Card>
            </div>
        </div>
    );
}
