import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight, Activity, Cpu } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(email, password);
            navigate(`/${user.role}/dashboard`);
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full -mr-64 -mt-64 blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full -ml-64 -mb-64 blur-3xl animate-pulse delay-700"></div>

            <Card className="w-full max-w-md border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2.5rem] bg-white/80 backdrop-blur-xl relative z-10 transition-all duration-700 animate-in fade-in zoom-in-95">
                <CardHeader className="p-10 pb-4 text-center space-y-4">
                    <div className="flex justify-center mb-2">
                        <div className="p-4 bg-primary/10 rounded-[1.5rem] shadow-sm transform hover:rotate-12 transition-transform duration-500">
                            <ShieldCheck className="w-8 h-8 text-primary" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">Access Control</CardTitle>
                        <CardDescription className="text-slate-500 font-bold italic">Secure decentralised health gateway</CardDescription>
                    </div>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="p-10 pt-4 space-y-6">
                        {error && (
                            <div className="p-4 text-sm font-bold text-destructive bg-destructive/5 rounded-2xl border border-destructive/20 animate-shake whitespace-pre-wrap">
                                <Activity className="w-4 h-4 inline mr-2 mb-0.5" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Institutional Email</Label>
                                <div className="relative group">
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="user@health-network.org"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoComplete="username"
                                        className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                                    />
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between px-1">
                                    <Label htmlFor="password" shaking={true} className="text-xs font-black text-slate-400 uppercase tracking-widest">Encrypted Auth Code</Label>
                                    <Link to="#" className="text-[10px] font-black text-primary hover:text-primary/70 uppercase tracking-wider">Pass Reset</Link>
                                </div>
                                <div className="relative group">
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        autoComplete="current-password"
                                        className="h-14 px-12 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-bold"
                                    />
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                                    <Cpu className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-100" />
                                </div>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="p-10 pt-0 flex flex-col space-y-6">
                        <Button
                            type="submit"
                            className="w-full h-14 rounded-2xl bg-primary hover:bg-teal-700 text-white font-black text-lg shadow-xl shadow-primary/20 transform transition-all active:scale-[0.98] group"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <div className="flex items-center gap-2">
                                    Authenticate <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </Button>

                        <div className="text-sm font-bold text-center text-slate-400">
                            New provider? <Link to="/register" className="text-primary hover:text-teal-700 transition-colors font-black uppercase tracking-widest text-[10px]">Initialize Identity</Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>

            {/* Branding Watermark */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 text-slate-300 font-bold select-none opacity-50">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-[0.3em]">H-BLOCK_SECURE_NODE_V2</span>
            </div>
        </div>
    );
}
