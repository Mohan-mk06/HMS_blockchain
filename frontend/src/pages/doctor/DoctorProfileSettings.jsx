import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function DoctorProfileSettings() {
    const { user } = useAuth();

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
                <p className="text-slate-500">View your doctor profile.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Professional Information</CardTitle>
                    <CardDescription>
                        Your verified credentials.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-slate-500">Name</Label>
                            <p className="font-medium text-lg">Dr. {user.name}</p>
                        </div>
                        <div>
                            <Label className="text-slate-500">Email</Label>
                            <p className="font-medium">{user.email}</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col gap-2">
                        <div>
                            <Label className="text-slate-500 text-xs">Connected Wallet</Label>
                            <p className="font-mono text-sm break-all">{user.walletAddress || 'Not connected'}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
