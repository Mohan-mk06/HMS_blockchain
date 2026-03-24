import { Outlet } from 'react-router-dom';
import Topnav from './Topnav';
import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout() {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            <Topnav />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar role={user.role} />
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
