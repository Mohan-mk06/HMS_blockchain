import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollText, Activity, ServerCrash, Key } from 'lucide-react';

export default function AdminLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const res = await adminService.getLogs();
            setLogs(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading system logs...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">System Logs</h1>
                    <p className="text-slate-500">Audit trail of critical system and blockchain interactions.</p>
                </div>
                <Button variant="outline" className="flex gap-2">
                    <ScrollText className="w-4 h-4" /> Export CSV
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Activity Trail</CardTitle>
                    <CardDescription>Chronological events from the smart contracts and backend services.</CardDescription>
                </CardHeader>
                <CardContent>
                    {logs.length === 0 ? (
                        <div className="text-center py-12 text-slate-500">No logs generated yet.</div>
                    ) : (
                        <div className="relative border-l border-slate-200 ml-3 space-y-6 py-4">
                            {logs.map(log => {
                                const isAuth = log.action.includes('auth') || log.action.includes('login');
                                const isAccess = log.action.includes('access');
                                const isEmergency = log.action.includes('emergency');

                                return (
                                    <div key={log._id} className="relative pl-6">
                                        <span className={`absolute -left-3 top-1 flex h-6 w-6 items-center justify-center rounded-full ring-8 ring-white ${isEmergency ? 'bg-red-100 text-red-600' :
                                                isAccess ? 'bg-indigo-100 text-indigo-600' :
                                                    isAuth ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {isEmergency ? <ServerCrash className="h-3 w-3" /> :
                                                isAccess ? <Key className="h-3 w-3" /> :
                                                    isAuth ? <ScrollText className="h-3 w-3" /> : <Activity className="h-3 w-3" />}
                                        </span>

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                                            <h4 className="text-sm font-semibold capitalize">{log.action.replace(/_/g, ' ')}</h4>
                                            <time className="mb-1 text-xs font-normal text-slate-400 sm:mb-0">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </time>
                                        </div>

                                        <p className="text-sm font-normal text-slate-500 mt-1">
                                            {log.details}
                                        </p>
                                        <div className="mt-2 text-xs font-mono text-slate-400">
                                            User ID: {log.userId}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

// Temporary Button mock since we forgot to import it at top
function Button({ variant, className, children, ...props }) {
    const classNames = `inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background ${variant === 'outline' ? 'border border-input hover:bg-accent hover:text-accent-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'} h-10 py-2 px-4 ${className}`;
    return <button className={classNames} {...props}>{children}</button>;
}
