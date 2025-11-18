import React, { useState } from 'react';
import Button from './Button';
import Card from './Card';

interface AuthProps {
  onLogin: (email: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && password.trim()) {
      onLogin(email.trim());
    } else {
      alert('Please enter a valid email and password.');
    }
  };

  const AuthBackground = () => (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
      <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full filter blur-3xl opacity-50"></div>
      <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-secondary/10 rounded-full filter blur-3xl opacity-50"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-center items-center p-4 relative">
      <AuthBackground />
      <div className="relative z-10 text-center mb-8">
        <h1 className="text-5xl font-bold text-primary">Welcome to Splitly Lite</h1>
        <p className="text-neutral-500 text-lg mt-2">The simplest way to split bills with friends.</p>
      </div>
      <Card className="w-full max-w-md z-10 p-8">
        <h2 className="text-2xl font-bold text-center text-neutral-800 mb-6">
          {isLogin ? 'Log In' : 'Create an Account'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-neutral-300 rounded-md shadow-sm placeholder-neutral-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-neutral-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-neutral-300 rounded-md shadow-sm placeholder-neutral-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="••••••••"
              required
            />
          </div>
          <Button type="submit" className="w-full !mt-6">
            {isLogin ? 'Log In' : 'Create Account'}
          </Button>
        </form>
        <div className="mt-6 text-center">
            <button onClick={() => setIsLogin(!isLogin)} className="text-sm text-primary hover:underline font-medium">
                {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Log In'}
            </button>
        </div>
      </Card>
       <p className="relative z-10 text-xs text-neutral-400 mt-6 text-center max-w-md">
        Note: This is a frontend simulation. Your data is stored securely in your browser's local storage and is scoped to the email you use to log in.
      </p>
    </div>
  );
};

export default Auth;