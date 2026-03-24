import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
    Activity, FileText, Calendar, ShieldAlert, FlaskConical,
    BriefcaseMedical, Settings, Tent, Pill, AlertTriangle,
    Users, Search, BarChart, CheckCircle, ScrollText, PieChart,
    ChevronRight, Home, LayoutDashboard, UserCircle
} from 'lucide-react';

const roleMenus = {
    patient: [
        { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
        { name: 'Medical Records', path: '/patient/records', icon: FileText },
        { name: 'Appointments', path: '/patient/appointments', icon: Calendar },
        { name: 'Access Requests', path: '/patient/access-requests', icon: ShieldAlert },
        { name: 'Lab Tests', path: '/patient/labs', icon: FlaskConical },
        { name: 'Insurance Claims', path: '/patient/insurance', icon: BriefcaseMedical },
        { name: 'Health Camps', path: '/patient/camps', icon: Tent },
        { name: 'Medicines', path: '/patient/medicines', icon: Pill },
        { name: 'Emergency Logs', path: '/patient/emergency', icon: AlertTriangle },
    ],
    doctor: [
        { name: 'Patient Search', path: '/doctor/search', icon: Search },
        { name: 'Access Requests', path: '/doctor/access-requests', icon: ShieldAlert },
        { name: 'Approved Patients', path: '/doctor/patients', icon: Users },
        { name: 'Consultations', path: '/doctor/consultations', icon: FileText },
        { name: 'Lab Orders', path: '/doctor/lab-orders', icon: FlaskConical },
        { name: 'Lab Results', path: '/doctor/lab-results', icon: Activity },
        { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
        { name: 'Emergency Logs', path: '/doctor/emergency-logs', icon: AlertTriangle },
    ],
    lab: [
        { name: 'Incoming Orders', path: '/lab/orders', icon: FlaskConical },
        { name: 'Completed Reports', path: '/lab/reports', icon: Activity },
        { name: 'Lab Profile', path: '/lab/settings', icon: Settings },
    ],
    insurance: [
        { name: 'All Claims', path: '/insurance/claims', icon: BriefcaseMedical },
        { name: 'Risk Analytics', path: '/insurance/analytics', icon: BarChart },
        { name: 'Company Profile', path: '/insurance/settings', icon: Settings },
    ],
    admin: [
        { name: 'System Stats', path: '/admin/stats', icon: PieChart },
        { name: 'Pending Approvals', path: '/admin/approvals', icon: CheckCircle },
        { name: 'User Management', path: '/admin/users', icon: Users },
        { name: 'System Logs', path: '/admin/logs', icon: ScrollText },
    ],
    government: [
        { name: 'Public Analytics', path: '/government/analytics', icon: BarChart },
        { name: 'Health Camps', path: '/government/camps', icon: Tent },
        { name: 'Medicine Outreach', path: '/government/medicines', icon: Pill },
        { name: 'System Audits', path: '/government/audits', icon: ScrollText },
    ]
};

export default function Sidebar({ role }) {
    const location = useLocation();
    const menuItems = roleMenus[role] || [];

    return (
        <aside className="w-72 bg-white border-r border-slate-100 h-[calc(100vh-4rem)] overflow-y-auto hidden md:block pt-6">
            <div className="px-6 mb-6">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                    Main Menu
                </span>
            </div>

            <nav className="px-4 space-y-1.5 focus:outline-none">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "group flex items-center justify-between px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 outline-none",
                                isActive
                                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]"
                                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            )}
                        >
                            <div className="flex items-center gap-3.5">
                                <Icon className={cn(
                                    "w-5 h-5 transition-transform duration-200 group-hover:scale-110",
                                    isActive ? "text-primary-foreground" : "text-slate-400 group-hover:text-primary"
                                )} />
                                <span>{item.name}</span>
                            </div>
                            {isActive && <ChevronRight className="w-4 h-4 text-primary-foreground/70" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-10 px-6 pt-10 border-t border-slate-50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                    Account & Support
                </span>
                <nav className="mt-4 space-y-1.5">
                    <Link
                        to={`/${role}/settings`}
                        className={cn(
                            "group flex items-center px-4 py-3 rounded-xl text-[13px] font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all",
                            location.pathname === `/${role}/settings` && "bg-slate-100 text-slate-900"
                        )}
                    >
                        <Settings className="w-5 h-5 mr-3.5 text-slate-400 group-hover:text-primary" />
                        Settings
                    </Link>
                </nav>
            </div>
        </aside>
    );
}
