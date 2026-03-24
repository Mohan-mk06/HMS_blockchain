import * as React from "react"
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Shield, Building2 } from 'lucide-react';

export default function GovernmentProfile() {
    const { user } = useAuth();

    if (!user) return <div>Unauthorized</div>;

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Government Authority Profile</h1>
                <p className="text-slate-500">System operator credentials.</p>
            </div>

            <Card className="border-indigo-100 shadow-sm">
                <CardHeader className="bg-indigo-50/50 border-b border-indigo-100">
                    <CardTitle className="flex items-center gap-2 text-indigo-900">
                        <Building2 className="w-5 h-5 text-indigo-600" />
                        Department Details
                    </CardTitle>
                    <CardDescription className="text-indigo-600/70">
                        Official representative information.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-slate-500">Email Address</Label>
                            <p className="font-medium text-lg">{user.email}</p>
                        </div>
                        <div>
                            <Label className="text-slate-500">Authorization Level</Label>
                            <div className="flex items-center gap-1 mt-1">
                                <Shield className="w-4 h-4 text-green-600" />
                                <p className="font-semibold text-green-700 capitalize">{user.role}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col gap-2">
                        <div>
                            <Label className="text-slate-500 text-xs">Authority Wallet Address</Label>
                            <p className="font-mono text-sm break-all text-slate-800">{user.walletAddress || 'Not connected'}</p>
                            <p className="text-xs text-slate-400 mt-2">
                                This is the wallet address registered to the IdentityContract for issuing government actions on-chain.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
