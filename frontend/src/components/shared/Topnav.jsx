import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, Bell, Shield, Search, User, Wallet, ChevronDown } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from '@/components/ui/input';

export default function Topnav() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [openNotify, setOpenNotify] = useState(false);
    const unreadCount = notifications.filter((n) => n.status === 'unread').length;

    useEffect(() => {
        if (!user || user.role !== 'patient') return;

        const fetchNotifications = async () => {
            try {
                const res = await notificationService.getNotifications();
                setNotifications(res.data.data || []);
            } catch (err) {
                console.error('Failed to load notifications', err);
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const handleMarkRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications((prev) =>
                prev.map((n) => (n._id === id ? { ...n, status: 'read' } : n))
            );
        } catch (err) {
            console.error('Failed to mark notification read', err);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
            {/* Logo Section */}
            <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-1.5 rounded-lg">
                    <Shield className="w-6 h-6 text-primary" />
                </div>
                <div className="flex flex-col">
                    <span className="font-bold text-slate-900 leading-none">MedChain</span>
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-1">
                        {user.role} Dashboard
                    </span>
                </div>
            </div>

            {/* Global Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search records, patients or tests..."
                        className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-primary/20 h-9 rounded-full text-sm"
                    />
                </div>
            </div>

            {/* Actions Section */}
            <div className="flex items-center gap-2">
                {/* Wallet Status */}
                <div className="hidden lg:block mr-2">
                    {user.walletAddress ? (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-accent text-accent-foreground border border-primary/10 rounded-full text-xs font-medium">
                            <Wallet className="w-3.5 h-3.5" />
                            <span className="font-mono">
                                {user.walletAddress.substring(0, 6)}...{user.walletAddress.substring(38)}
                            </span>
                        </div>
                    ) : (
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-full border-primary/20 text-primary hover:bg-primary/5 h-8"
                            asChild
                        >
                            <Link to={`/${user.role}/wallet`}>
                                <Wallet className="w-4 h-4 mr-2" />
                                Connect Wallet
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Notifications */}
                <div className="relative">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative rounded-full hover:bg-slate-100"
                        onClick={() => setOpenNotify((v) => !v)}
                    >
                        <Bell className="w-5 h-5 text-slate-600" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-destructive text-[10px] text-white rounded-full flex items-center justify-center border-2 border-white">
                                {unreadCount > 9 ? '!' : unreadCount}
                            </span>
                        )}
                    </Button>

                    {openNotify && (
                        <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                                    {unreadCount} NEW
                                </span>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="px-4 py-8 text-center">
                                        <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                        <p className="text-xs text-slate-500">You're all caught up!</p>
                                    </div>
                                ) : (
                                    notifications.map((n) => (
                                        <div
                                            key={n._id}
                                            className={`px-4 py-3 text-xs border-b border-slate-50 transition-colors ${n.status === 'unread' ? 'bg-primary/5 hover:bg-primary/10' : 'bg-white hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start gap-3">
                                                <div className="flex-1">
                                                    <p className="text-slate-700 leading-relaxed font-medium">{n.message}</p>
                                                    <p className="mt-1 text-[10px] text-slate-400">
                                                        {new Date(n.createdAt).toLocaleDateString()} • {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                                {n.status === 'unread' && (
                                                    <button
                                                        type="button"
                                                        className="text-[10px] font-bold text-primary hover:text-primary/80"
                                                        onClick={() => handleMarkRead(n._id)}
                                                    >
                                                        DONE
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-2 border-t border-slate-100 text-center">
                                <button className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">
                                    View All Activity
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-4 w-px bg-slate-200 mx-1"></div>

                {/* User Profile Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-10 pl-2 pr-1 rounded-full hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200">
                            <div className="flex items-center gap-2">
                                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white text-[10px] font-bold border-2 border-white shadow-sm">
                                    {user.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="hidden md:flex flex-col items-start mr-1">
                                    <span className="text-xs font-bold text-slate-900 leading-none">{user.name}</span>
                                    <span className="text-[10px] text-slate-500 mt-0.5">Account verified</span>
                                </div>
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                            </div>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 mt-1 rounded-xl shadow-xl border-slate-100">
                        <DropdownMenuLabel className="font-normal p-4">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-bold text-slate-900">{user.name}</p>
                                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-slate-100" />
                        <DropdownMenuItem className="py-2.5 px-4 cursor-pointer focus:bg-primary/5 focus:text-primary rounded-lg mx-1 my-0.5">
                            <User className="mr-2 h-4 w-4" />
                            <span>My Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="py-2.5 px-4 cursor-pointer focus:bg-primary/5 focus:text-primary rounded-lg mx-1 my-0.5">
                            <Shield className="mr-2 h-4 w-4" />
                            <span>Privacy Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-slate-100" />
                        <DropdownMenuItem onClick={handleLogout} className="py-2.5 px-4 cursor-pointer text-destructive focus:bg-destructive/5 focus:text-destructive rounded-lg mx-1 my-0.5">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Log out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
