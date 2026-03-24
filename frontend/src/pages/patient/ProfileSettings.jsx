import { useState, useEffect } from 'react';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ProfileSettings() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const [formData, setFormData] = useState({
        phone: '',
        emergencyContact: '',
        address: '',
        bloodGroup: '',
        allergies: '', // comma separated string
        chronicConditions: '' // comma separated string
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const res = await patientService.getProfile();
            const p = res.data.data;
            if (p) {
                setFormData({
                    phone: p.phone || '',
                    emergencyContact: p.emergencyContact || '',
                    address: p.address || '',
                    bloodGroup: p.bloodGroup || '',
                    allergies: p.allergies ? p.allergies.join(', ') : '',
                    chronicConditions: p.chronicConditions ? p.chronicConditions.join(', ') : '',
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: '', type: '' });

        try {
            const payload = {
                ...formData,
                allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()).filter(s => s) : [],
                chronicConditions: formData.chronicConditions ? formData.chronicConditions.split(',').map(s => s.trim()).filter(s => s) : []
            };
            await patientService.updateProfile(payload);
            setMessage({ text: 'Profile updated successfully!', type: 'success' });
        } catch (err) {
            console.error(err);
            setMessage({ text: err.response?.data?.message || 'Failed to update profile', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div>Loading profile...</div>;

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
                <p className="text-slate-500">Manage your personal and medical information.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                        Your core identity details are tied to your DHID.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-slate-500">Name</Label>
                            <p className="font-medium text-lg">{user.name}</p>
                        </div>
                        <div>
                            <Label className="text-slate-500">Email</Label>
                            <p className="font-medium">{user.email}</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col gap-2">
                        <div>
                            <Label className="text-slate-500 text-xs">Digital Health ID (DHID)</Label>
                            <p className="font-mono font-semibold">{user.dhid}</p>
                        </div>
                        <div>
                            <Label className="text-slate-500 text-xs">Connected Wallet</Label>
                            <p className="font-mono text-sm break-all">{user.walletAddress || 'Not connected'}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <form onSubmit={handleSubmit}>
                    <CardHeader>
                        <CardTitle>Medical Profile</CardTitle>
                        <CardDescription>
                            Update your contact details and basic medical overview.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {message.text && (
                            <div className={`p-3 text-sm rounded-md border ${message.type === 'success' ? 'text-green-700 bg-green-50 border-green-200' : 'text-red-700 bg-red-50 border-red-200'}`}>
                                {message.text}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="emergencyContact">Emergency Contact Number</Label>
                                <Input id="emergencyContact" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Input id="address" name="address" value={formData.address} onChange={handleChange} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="bloodGroup">Blood Group</Label>
                            <Input id="bloodGroup" name="bloodGroup" placeholder="e.g. O+, A-" value={formData.bloodGroup} onChange={handleChange} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="allergies">Allergies (comma separated)</Label>
                            <Input id="allergies" name="allergies" placeholder="Peanuts, Penicillin" value={formData.allergies} onChange={handleChange} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="chronicConditions">Chronic Conditions (comma separated)</Label>
                            <Input id="chronicConditions" name="chronicConditions" placeholder="Asthma, Diabetes" value={formData.chronicConditions} onChange={handleChange} />
                        </div>

                    </CardContent>
                    <div className="px-6 pb-6 pt-2">
                        <Button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
