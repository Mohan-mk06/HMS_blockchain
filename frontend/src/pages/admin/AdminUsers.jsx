import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, UserPlus, ShieldPlus } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        department: '',
        region: ''
    });

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const res = await adminService.getUsers();
            setUsers(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await adminService.updateUserStatus(id, status);
            loadUsers();
        } catch (e) {
            console.error(e);
        }
    };

    const handleGovtSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await adminService.createGovernmentAccount(formData);
            setIsDialogOpen(false);
            setFormData({ email: '', password: '', department: '', region: '' });
            loadUsers();
        } catch (err) {
            console.error("Failed to create user", err);
            alert(err.response?.data?.message || 'Failed to create government account');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading users...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
                    <p className="text-slate-500">Manage registered system users and provision authority accounts.</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
                            <ShieldPlus className="w-4 h-4" /> Provision Govt Account
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Government Authority</DialogTitle>
                            <DialogDescription>
                                Provision an account for a government or health department official.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleGovtSubmit} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    placeholder="official@health.gov"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Temporary Password</Label>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Department</Label>
                                <Input
                                    placeholder="e.g. Ministry of Health"
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Region/State</Label>
                                <Input
                                    placeholder="e.g. National"
                                    value={formData.region}
                                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={submitting}>
                                {submitting ? 'Creating...' : 'Create Account'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Registered Users</CardTitle>
                    <CardDescription>All system participants across roles.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                                <tr>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Approval</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user._id} className="border-b hover:bg-slate-50/50">
                                        <td className="px-4 py-3 font-medium">{user.email}</td>
                                        <td className="px-4 py-3 capitalize">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${user.role === 'patient' ? 'bg-blue-100 text-blue-700' :
                                                    user.role === 'doctor' ? 'bg-purple-100 text-purple-700' :
                                                        user.role === 'admin' ? 'bg-red-100 text-red-700' :
                                                            'bg-slate-100 text-slate-700'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 capitalize">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 capitalize">
                                            {user.approvalStatus === 'approved' ? (
                                                <span className="text-green-600 font-medium text-xs">Approved</span>
                                            ) : user.approvalStatus === 'pending' ? (
                                                <span className="text-amber-600 font-medium text-xs">Pending</span>
                                            ) : (
                                                <span className="text-slate-400 font-medium text-xs">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {user.role !== 'admin' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleStatusUpdate(user._id, user.status === 'active' ? 'suspended' : 'active')}
                                                    className={user.status === 'active' ? 'text-red-600 border-red-200' : 'text-green-600 border-green-200'}
                                                >
                                                    {user.status === 'active' ? 'Suspend' : 'Activate'}
                                                </Button>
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
