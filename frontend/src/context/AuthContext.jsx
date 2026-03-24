import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Attempt to load user from token on mount
        const loadUser = async () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (token && storedUser) {
                try {
                    // Ideally we'd hit a /me endpoint here to verify token, but using cached for speed
                    setUser(JSON.parse(storedUser));
                } catch (e) {
                    console.error("Failed to parse user", e);
                    logout();
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        // The backend response structure is { success: true, data: { token, _id, name, role, ... } }
        const { token, ...userData } = res.data.data;

        if (!userData || !userData.role) {
            throw new Error('Invalid server response: user role missing');
        }

        // Check if role is approved (for doctors/labs/insurance)
        if (['doctor', 'lab', 'insurance'].includes(userData.role) && userData.approvalStatus !== 'approved') {
            throw new Error('Your account is pending admin approval.');
        }

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const register = async (userData) => {
        const res = await api.post('/auth/register', userData);
        return res.data.data; // Return the data part
    };

    const connectWallet = async (walletAddress) => {
        try {
            const res = await api.post('/auth/connect-wallet', { walletAddress });
            const updatedUser = { ...user, walletAddress: res.data.data.walletAddress };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            return updatedUser;
        } catch (err) {
            throw err;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, connectWallet, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
