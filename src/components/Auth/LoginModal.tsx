import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { X } from 'lucide-react';
import { useChatStore } from '@/hooks/useChatStore';

export const LoginModal = () => {
  const { isLoginOpen, setLoginOpen, setUser, loadSupabaseChats } = useChatStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  if (!isLoginOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
        setError('Supabase is not configured.');
        return;
    }
    setLoading(true);
    setError('');

    try {
        let result;
        if (mode === 'signup') {
            result = await supabase.auth.signUp({ email, password });
        } else {
            result = await supabase.auth.signInWithPassword({ email, password });
        }

        if (result.error) throw result.error;

        if (result.data.user) {
            setUser(result.data.user);
            setLoginOpen(false);
            loadSupabaseChats();
        } else if (mode === 'signup') {
            setError('Check your email for confirmation.');
        }
    } catch (err: any) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-800 bg-black p-6 shadow-2xl relative">
        <button
            onClick={() => setLoginOpen(false)}
            className="absolute right-4 top-4 text-gray-400 hover:text-white"
        >
            <X size={20} />
        </button>

        <h2 className="text-xl font-medium text-white mb-6">
            {mode === 'signin' ? 'Login to ATS' : 'Create Account'}
        </h2>

        <form onSubmit={handleAuth} className="space-y-4">
            <div>
                <label className="text-xs text-gray-500 mb-1 block">Email</label>
                <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>
            <div>
                <label className="text-xs text-gray-500 mb-1 block">Password</label>
                <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Processing...' : (mode === 'signin' ? 'Sign In' : 'Sign Up')}
            </Button>
        </form>

        <div className="mt-4 text-center">
            <button
                onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                className="text-xs text-gray-400 hover:text-white underline"
            >
                {mode === 'signin' ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
        </div>
      </div>
    </div>
  );
};
