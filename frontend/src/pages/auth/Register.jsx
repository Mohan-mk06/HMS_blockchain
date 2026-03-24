import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import {
    Fingerprint,
    Mail,
    Lock,
    User,
    UserCircle,
    Stethoscope,
    FlaskConical,
    BriefcaseMedical,
    Award,
    Building2,
    Loader2,
    CheckCircle,
    ShieldAlert,
    ArrowRight
} from 'lucide-react';

export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'patient',
        // Patient specific
        phone: '',
        dateOfBirth: '',
        gender: '',
        bloodGroup: '',
        allergies: '',
        chronicConditions: '',
        address: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyContactRelation: '',
        // Doctor specific
        licenseNumber: '',
        specialization: '',
        // Hospital extra
        hospitals: '',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleChange = (val) => {
        setFormData({ ...formData, role: val });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const payload = { ...formData };
            if (payload.role === 'doctor' && payload.hospitals) {
                payload.hospitals = payload.hospitals.split(',').map(h => h.trim());
            }

            if (payload.role === 'patient') {
                payload.allergies = payload.allergies.split(',').map(a => a.trim()).filter(Boolean);
                payload.chronicConditions = payload.chronicConditions.split(',').map(c => c.trim()).filter(Boolean);
                payload.emergencyContact = {
                    name: formData.emergencyContactName,
                    phone: formData.emergencyContactPhone,
                    relation: formData.emergencyContactRelation
                };
                // Remove individual fields after grouping
                delete payload.emergencyContactName;
                delete payload.emergencyContactPhone;
                delete payload.emergencyContactRelation;
            }

            await register(payload);

            setSuccess('Registration committed to node pool! Routing to login...');
            setTimeout(() => navigate('/login'), 2500);

        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case 'patient': return <UserCircle className="w-5 h-5 text-primary" />;
            case 'doctor': return <Stethoscope className="w-5 h-5 text-blue-500" />;
            case 'lab': return <FlaskConical className="w-5 h-5 text-purple-500" />;
            case 'insurance': return <BriefcaseMedical className="w-5 h-5 text-teal-500" />;
            default: return <User className="w-5 h-5" />;
        }
    };

    return (
        <div className="min-h-screen py-16 flex items-center justify-center bg-[#F8FAFC] relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full -ml-80 -mt-80 blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/5 rounded-full -mr-80 -mb-80 blur-3xl animate-pulse delay-1000"></div>

            <Card className="w-full max-w-2xl border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[3rem] bg-white/90 backdrop-blur-xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <CardHeader className="p-12 pb-6 text-center space-y-4">
                    <div className="flex justify-center mb-2">
                        <div className="p-4 bg-white rounded-[1.5rem] shadow-xl shadow-slate-200/50 border border-slate-50">
                            <Fingerprint className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <CardTitle className="text-4xl font-extrabold text-slate-900 tracking-tight">Identity Enrollment</CardTitle>
                        <CardDescription className="text-slate-500 font-bold italic">Initialize your decentralised health profile</CardDescription>
                    </div>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="p-12 pt-0 space-y-8">
                        {error && (
                            <div className="p-4 text-sm font-black text-destructive bg-destructive/5 rounded-2xl border border-destructive/10 animate-shake flex items-center gap-3">
                                <ShieldAlert className="w-5 h-5 shrink-0" />
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="p-4 text-sm font-black text-emerald-600 bg-emerald-50 rounded-2xl border border-emerald-100 animate-in zoom-in-95 duration-300 flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 shrink-0" />
                                {success}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Provider / User Name</Label>
                                <div className="relative group">
                                    <Input id="name" name="name" placeholder="E.g. Dr. Jane Smith" value={formData.name} onChange={handleChange} required autoComplete="name" className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold" />
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Access Level</Label>
                                <Select value={formData.role} onValueChange={handleRoleChange}>
                                    <SelectTrigger className="h-14 px-4 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold">
                                        <div className="flex items-center gap-3">
                                            {getRoleIcon(formData.role)}
                                            <SelectValue placeholder="Select a role" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-2xl p-2">
                                        <SelectItem value="patient" className="rounded-xl p-3 font-bold">Patient / Individual</SelectItem>
                                        <SelectItem value="doctor" className="rounded-xl p-3 font-bold">Verified Physician</SelectItem>
                                        <SelectItem value="lab" className="rounded-xl p-3 font-bold">Bio-Laboratory</SelectItem>
                                        <SelectItem value="insurance" className="rounded-xl p-3 font-bold">Carrier Institution</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Primary Communications Email</Label>
                            <div className="relative group">
                                <Input id="email" name="email" type="email" placeholder="m@example-healthcare.com" value={formData.email} onChange={handleChange} required autoComplete="email" className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold" />
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" shaking={true} className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Security Cipher (Min. 8 chars)</Label>
                            <div className="relative group">
                                <Input id="password" name="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required minLength={8} autoComplete="new-password" className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold" />
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                            </div>
                        </div>

                        {/* Patient Specific Fields */}
                        {formData.role === 'patient' && (
                            <div className="pt-6 border-t border-slate-100 space-y-6 animate-in slide-in-from-top-4 duration-500">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Phone Number</Label>
                                        <Input id="phone" name="phone" placeholder="+1..." value={formData.phone} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="dateOfBirth" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Date of Birth</Label>
                                        <Input id="dateOfBirth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Gender</Label>
                                        <Select value={formData.gender} onValueChange={(v) => setFormData({...formData, gender: v})}>
                                            <SelectTrigger className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold">
                                                <SelectValue placeholder="Select Gender" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-2xl border-slate-100 p-2">
                                                <SelectItem value="male" className="rounded-xl p-3 font-bold">Male</SelectItem>
                                                <SelectItem value="female" className="rounded-xl p-3 font-bold">Female</SelectItem>
                                                <SelectItem value="other" className="rounded-xl p-3 font-bold">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Blood Group</Label>
                                        <Select value={formData.bloodGroup} onValueChange={(v) => setFormData({...formData, bloodGroup: v})}>
                                            <SelectTrigger className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold">
                                                <SelectValue placeholder="Select Blood Group" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-2xl border-slate-100 p-2">
                                                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                                    <SelectItem key={bg} value={bg} className="rounded-xl p-3 font-bold">{bg}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Residential Address</Label>
                                    <Input id="address" name="address" placeholder="123 Health St, Bio City" value={formData.address} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="allergies" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Allergies (Optional, CSV)</Label>
                                        <Input id="allergies" name="allergies" placeholder="Peanuts, Penicillin" value={formData.allergies} onChange={handleChange} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="chronicConditions" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Chronic Conditions (Optional, CSV)</Label>
                                        <Input id="chronicConditions" name="chronicConditions" placeholder="Diabetes, Hypertension" value={formData.chronicConditions} onChange={handleChange} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4">
                                    <Label className="text-[10px] font-black text-primary uppercase tracking-widest px-2">Emergency Contact Details</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <Input name="emergencyContactName" placeholder="Name" value={formData.emergencyContactName} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                        <Input name="emergencyContactPhone" placeholder="Phone" value={formData.emergencyContactPhone} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                        <Input name="emergencyContactRelation" placeholder="Relation" value={formData.emergencyContactRelation} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Professional Credentials Section */}
                        {['doctor', 'lab', 'insurance'].includes(formData.role) && (
                            <div className="pt-6 border-t border-slate-100 space-y-6 animate-in slide-in-from-top-4 duration-500">
                                <div className="space-y-2">
                                    <Label htmlFor="licenseNumber" className="text-[10px] font-black text-primary uppercase tracking-widest px-2 flex items-center gap-2">
                                        <Award className="w-3.5 h-3.5" /> Professional ID / Permit
                                    </Label>
                                    <Input id="licenseNumber" name="licenseNumber" placeholder="E.g. LIC-9982711" value={formData.licenseNumber} onChange={handleChange} required className="h-14 rounded-2xl border-primary/10 bg-primary/5 focus:bg-white focus:border-primary transition-all font-black text-primary" />
                                </div>

                                {formData.role === 'doctor' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="specialization" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Field of Medicine</Label>
                                            <Input id="specialization" name="specialization" placeholder="e.g. Neuro-Oncology" value={formData.specialization} onChange={handleChange} required className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="hospitals" className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-1.5"><Building2 className="w-3 h-3" /> Affiliated Links</Label>
                                            <Input id="hospitals" name="hospitals" placeholder="Hosp A, Clinic B" value={formData.hospitals} onChange={handleChange} className="h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary transition-all font-bold" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                    </CardContent>
                    <CardFooter className="p-12 pt-0 flex flex-col space-y-8">
                        <Button
                            type="submit"
                            className="w-full h-16 rounded-[2rem] bg-slate-900 border-none hover:bg-slate-800 text-white font-black text-lg shadow-2xl shadow-slate-200 transform transition-all active:scale-[0.98] group"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <div className="flex items-center gap-3">
                                    Register Identity <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                                </div>
                            )}
                        </Button>
                        <div className="text-sm font-bold text-center text-slate-400">
                            Already archived? <Link to="/login" className="text-primary hover:text-teal-700 transition-colors font-black uppercase tracking-widest text-[10px]">Resume Session</Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
