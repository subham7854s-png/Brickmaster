import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, TrendingUp, ShieldCheck, Users, Truck, Mail, Phone } from 'lucide-react';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const { signIn, signUp, signInWithGoogle } = useAuth();

    React.useEffect(() => {
        // Check for error parameters in the URL fragment (Supabase often puts them there)
        const hash = window.location.hash;
        if (hash) {
            const params = new URLSearchParams(hash.substring(1));
            const errorMsg = params.get('error_description') || params.get('error');
            if (errorMsg) {
                setError(decodeURIComponent(errorMsg.replace(/\+/g, ' ')));
                // Clear the hash to avoid showing the same error on refresh
                window.history.replaceState(null, null, ' ');
            }
        }

        // Also check query parameters
        const queryParams = new URLSearchParams(window.location.search);
        const queryError = queryParams.get('error_description') || queryParams.get('error');
        if (queryError) {
            setError(decodeURIComponent(queryError.replace(/\+/g, ' ')));
            // Clear query params
            window.history.replaceState(null, null, window.location.pathname);
        }
    }, []);

    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log('[Login] Initiating Google Sign-In...');
            await signInWithGoogle();
        } catch (err) {
            console.error('[Login] Google Sign-In Error:', err.message);
            setError(err.message);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);

        let finalEmail = email;

        if (!finalEmail && username) {
            const usernameRegex = /^[a-zA-Z0-9_]+$/;
            if (!usernameRegex.test(username)) {
                setError("Username can only contain letters, numbers, and underscores.");
                setLoading(false);
                return;
            }
            finalEmail = `${username.toLowerCase()}@brickmaster.com`;
        }

        if (!finalEmail) {
            setError("Please enter your email.");
            setLoading(false);
            return;
        }

        try {
            if (isLogin) {
                await signIn(finalEmail, password);
            } else {
                await signUp(finalEmail, password, { full_name: fullName, username: username });
                setSuccessMessage("Account created successfully! You can now sign in.");
                setIsLogin(true);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <div className="relative bg-[#FF6B6B] overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
                    </svg>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32 flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="text-center lg:text-left text-white max-w-2xl">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
                            Master Your <br />
                            <span className="text-yellow-300">Brick Production</span>
                        </h1>
                        <p className="text-xl sm:text-2xl text-red-100 mb-8 font-light">
                            The complete solution for managing inventory, labor, sales, and analytics for modern brick kilns.
                        </p>
                        <div className="flex flex-wrap justify-center lg:justify-start gap-4">
                            <span className="px-5 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-sm font-medium">
                                🚀 Real-time Analytics
                            </span>
                            <span className="px-5 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-sm font-medium">
                                👥 Labor Management
                            </span>
                            <span className="px-5 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-sm font-medium">
                                📦 Smart Inventory
                            </span>
                        </div>
                    </div>

                    <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all hover:scale-[1.01]">
                        <div className="px-8 py-10">
                            <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">
                                {isLogin ? 'Welcome Back' : 'Create Account'}
                            </h2>
                            <p className="text-center text-gray-500 mb-8">
                                {isLogin ? 'Sign in to access your dashboard' : 'Join BrickMaster today'}
                            </p>

                            {error && (
                                <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-r shadow-sm">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <ShieldCheck className="h-5 w-5 text-red-500" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-red-700 font-medium">{error}</p>
                                            {error.toLowerCase().includes('rate limit') && (
                                                <div className="mt-2 p-2 bg-white/50 border border-red-100 rounded text-xs text-red-600 leading-relaxed">
                                                    <strong>💡 Admin Tip:</strong> Supabase has hourly security limits.
                                                    Please go to <strong>Authentication &gt; Settings</strong> in your Supabase dashboard to increase
                                                    "Max Signups per Hour" or disable "Confirm Email".
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {successMessage && (
                                <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-r">
                                    <div className="flex">
                                        <div className="ml-3">
                                            <p className="text-sm text-green-700">{successMessage}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {!isLogin && (
                                    <>
                                        <div>
                                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                                                Full Name
                                            </label>
                                            <div className="mt-1">
                                                <input
                                                    id="fullName"
                                                    name="fullName"
                                                    type="text"
                                                    required
                                                    value={fullName}
                                                    onChange={(e) => setFullName(e.target.value)}
                                                    className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6B6B] focus:border-[#FF6B6B] sm:text-sm transition-colors"
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                                Username
                                            </label>
                                            <div className="mt-1">
                                                <input
                                                    id="username"
                                                    name="username"
                                                    type="text"
                                                    autoComplete="username"
                                                    required
                                                    value={username}
                                                    onChange={(e) => setUsername(e.target.value)}
                                                    className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6B6B] focus:border-[#FF6B6B] sm:text-sm transition-colors"
                                                    placeholder="username"
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                        Email Address
                                    </label>
                                    <div className="mt-1">
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6B6B] focus:border-[#FF6B6B] sm:text-sm transition-colors"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                        Password
                                    </label>
                                    <div className="mt-1">
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete={isLogin ? "current-password" : "new-password"}
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="appearance-none block w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6B6B] focus:border-[#FF6B6B] sm:text-sm transition-colors"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                {isLogin && (
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <input
                                                id="remember-me"
                                                name="remember-me"
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                className="h-4 w-4 text-[#FF6B6B] focus:ring-[#FF6B6B] border-gray-300 rounded cursor-pointer"
                                            />
                                            <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 cursor-pointer">
                                                Remember me
                                            </label>
                                        </div>

                                        <div className="text-sm">
                                            <a href="#" className="font-medium text-[#FF6B6B] hover:text-red-500">
                                                Forgot password?
                                            </a>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-[#FF6B6B] hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6B6B] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <span className="flex items-center gap-2">
                                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                {isLogin ? 'Signing in...' : 'Creating Account...'}
                                            </span>
                                        ) : (isLogin ? 'Sign in' : 'Create Account')}
                                    </button>
                                </div>
                            </form>

                            <div className="mt-6">
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-200"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-2 bg-white text-gray-500">Or continue with</span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <button
                                        onClick={handleGoogleLogin}
                                        disabled={loading}
                                        className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6B6B] transition-all disabled:opacity-50"
                                    >
                                        {loading && !email ? (
                                            <svg className="animate-spin h-5 w-5 text-[#FF6B6B]" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path
                                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                                    fill="#4285F4"
                                                />
                                                <path
                                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                                    fill="#34A853"
                                                />
                                                <path
                                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                                    fill="#FBBC05"
                                                />
                                                <path
                                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.14-4.53z"
                                                    fill="#EA4335"
                                                />
                                            </svg>
                                        )}
                                        {loading && !email ? 'Connecting...' : 'Google'}
                                    </button>
                                </div>
                            </div>

                            <div className="mt-6 text-center">
                                <p className="text-sm text-gray-600">
                                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                                    <button
                                        onClick={() => {
                                            setIsLogin(!isLogin);
                                            setError(null);
                                            setSuccessMessage(null);
                                        }}
                                        className="font-medium text-[#FF6B6B] hover:text-red-500 focus:outline-none hover:underline"
                                    >
                                        {isLogin ? "Create Account" : "Sign In"}
                                    </button>
                                </p>
                            </div>
                        </div>
                        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 text-center">
                            <p className="text-xs text-gray-500">
                                Protected by Supabase Auth & Industry Standard Security
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="py-16 sm:py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-[#FF6B6B] font-semibold tracking-wide uppercase">Features</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Everything needed to run your kiln
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                            BrickMaster combines powerful tools into one intuitive interface.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                                <Package size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Smart Inventory</h3>
                            <p className="text-gray-500">Track raw materials and finished goods with real-time updates and low stock alerts.</p>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                                <TrendingUp size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Sales & Analytics</h3>
                            <p className="text-gray-500">Visualize your revenue, track expenses, and monitor monthly growth with beautiful charts.</p>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4">
                                <Users size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Labor Management</h3>
                            <p className="text-gray-500">Manage daily attendance, calculate wages, and track worker performance effortlessly.</p>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mb-4">
                                <Truck size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Logistics Tracking</h3>
                            <p className="text-gray-500">Monitor transport logs (Gaadi Wala) and ensure timely deliveries and pickups.</p>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-lg flex items-center justify-center mb-4">
                                <ShieldCheck size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Secure & Reliable</h3>
                            <p className="text-gray-500">Built with Supabase for enterprise-grade security and data reliability.</p>
                        </div>

                        <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                                <LayoutDashboard size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Central Dashboard</h3>
                            <p className="text-gray-500">A unified view of your entire operation at a glance. Make data-driven decisions.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="py-16 bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold mb-4">About BrickMaster</h2>
                    <p className="text-gray-400 max-w-3xl mx-auto text-lg mb-8">
                        Our mission is to digitize the traditional brick kiln industry. We believe in empowering owners with tools that bring transparency, efficiency, and growth. BrickMaster is designed by industry experts, for industry leaders.
                    </p>
                    <div className="flex justify-center gap-8">
                        <div className="text-center">
                            <span className="block text-4xl font-bold text-[#FF6B6B]">500+</span>
                            <span className="text-sm text-gray-500">Kilns Powered</span>
                        </div>
                        <div className="text-center">
                            <span className="block text-4xl font-bold text-[#FF6B6B]">1M+</span>
                            <span className="text-sm text-gray-500">Bricks Tracked</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="py-16 bg-white border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        <div className="w-48 h-48 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 border-4 border-[#FF6B6B] shadow-xl overflow-hidden">
                            <Users size={64} className="text-gray-400" />
                        </div>

                        <div className="text-center md:text-left">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">About Me</h2>
                            <h3 className="text-2xl font-semibold text-[#FF6B6B] mb-4">Subham Kumar Saw</h3>
                            <p className="text-lg text-gray-600 mb-6 max-w-2xl">
                                Hi, I'm the developer behind BrickMaster. I built this platform to solve the real-world challenges of brick kiln management. My goal is to simplify your operations through smart technology and intuitive design.
                            </p>

                            <div className="flex flex-col md:flex-row gap-6 justify-center md:justify-start">
                                <div className="flex items-center gap-2 text-gray-700">
                                    <div className="p-2 bg-red-50 rounded-lg text-[#FF6B6B]">
                                        <Phone size={20} />
                                    </div>
                                    <span className="font-medium">+91 9572167211</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <div className="p-2 bg-red-50 rounded-lg text-[#FF6B6B]">
                                        <Mail size={20} />
                                    </div>
                                    <span className="font-medium text-gray-900">
                                        subham7854s@gmail.com
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="bg-gray-50 border-t border-gray-200 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <span className="text-xl font-bold text-gray-900">BrickMaster</span>
                        <p className="text-sm text-gray-500 mt-1">© {new Date().getFullYear()} BrickMaster Inc. All rights reserved. (v1.1.9)</p>
                    </div>
                    <div className="flex gap-6 text-sm text-gray-600">
                        <a href="#" className="hover:text-[#FF6B6B] transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-[#FF6B6B] transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-[#FF6B6B] transition-colors">Contact Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Login;
