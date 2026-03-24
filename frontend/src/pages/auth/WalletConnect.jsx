import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ethers } from 'ethers';

export default function WalletConnect() {
    const { user, connectWallet } = useAuth();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleConnect = async () => {
        setError('');
        setLoading(true);

        try {
            if (!window.ethereum) {
                throw new Error('MetaMask is not installed. Please install it to continue.');
            }

            // Request account access
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            const address = accounts[0];

            if (!address) {
                throw new Error('No account found.');
            }

            // Call backend to link wallet
            await connectWallet(address);

            // Redirect to dashboard
            navigate(`/${user.role}/dashboard`);

        } catch (err) {
            setError(err.message || 'Failed to connect wallet');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        // Only patients can skip in this architecture (fallback to custodial)
        if (user.role === 'patient') {
            navigate('/patient/dashboard');
        } else {
            setError('Professionals must connect a wallet to verify identity.');
        }
    };

    return (
        <div className="min-h-screen py-20 flex items-center justify-center bg-slate-50">
            <Card className="w-full max-w-lg text-center">
                <CardHeader className="space-y-4">
                    <div className="mx-auto bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                        {/* Simple Metamask fox placeholder */}
                        <svg width="32" height="32" viewBox="0 0 111 111" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M101.9 28.5L88.9 13.9L74.8 38.6L101.9 28.5L101.9 28.5Z" fill="#E17726" />
                            <path d="M8.50001 28.5L21.5 13.9L35.6 38.6L8.50001 28.5Z" fill="#E17726" />
                            <path d="M74.8 38.6L55.2 55.4L81.5 61.6L101.9 28.5L74.8 38.6Z" fill="#E27625" />
                            <path d="M35.6 38.6L55.2 55.4L28.9 61.6L8.5 28.5L35.6 38.6Z" fill="#E27625" />
                            <path d="M55.2 55.4L74.8 38.6L88.9 13.9L64.3 22.1L55.2 55.4Z" fill="#D5BFB2" />
                            <path d="M55.2 55.4L35.6 38.6L21.5 13.9L46.1 22.1L55.2 55.4Z" fill="#D5BFB2" />
                            <path d="M55.2 92.4L70.1 100.2L81.2 88.5L81.5 61.6L55.2 55.4L55.2 92.4" fill="#E17726" />
                            <path d="M55.2 92.4L40.3 100.2L29.2 88.5L28.9 61.6L55.2 55.4L55.2 92.4" fill="#E17726" />
                            <path d="M81.5 61.6L105.7 75.3L81.2 88.5L81.5 61.6L81.5 61.6Z" fill="#CC6228" />
                            <path d="M28.9 61.6L4.70001 75.3L29.2 88.5L28.9 61.6L28.9 61.6Z" fill="#CC6228" />
                            <path d="M81.2 88.5L70.1 100.2L81.8 107.5L105.7 75.3L81.2 88.5L81.2 88.5Z" fill="#E27525" />
                            <path d="M29.2 88.5L40.3 100.2L28.6 107.5L4.70004 75.3L29.2 88.5L29.2 88.5Z" fill="#E27525" />
                        </svg>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight">Connect your Wallet</CardTitle>
                    <CardDescription>
                        Link your MetaMask wallet to interact with the blockchain network and verify your identity.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200 text-left mb-4">{error}</div>}
                    <Button onClick={handleConnect} disabled={loading} size="lg" className="w-full bg-orange-500 hover:bg-orange-600">
                        {loading ? 'Connecting...' : 'Connect MetaMask'}
                    </Button>
                </CardContent>
                <CardFooter className="justify-center">
                    {user?.role === 'patient' && (
                        <Button variant="ghost" className="text-sm text-slate-500 hover:text-slate-800" onClick={handleSkip}>
                            Skip for now (Use Custodial Wallet)
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
