import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { useUserStore } from '../../store/userStore';
import { showToast } from '../../components/ui/Toast';

export function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useUserStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      login(email, password);
      showToast('Welcome back!', 'success');
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
      showToast(err.message || 'Login failed', 'error');
    }
  };

  return (
    <Card className="w-full">
      <form onSubmit={handleSubmit}>
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription>Enter your email and password to sign in to your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg border border-red-500/20 bg-red-950/10 text-red-400 text-xs text-center">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <label
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              htmlFor="email"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <Input
              id="email"
              type="email"
              placeholder="prathamesh@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                htmlFor="password"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <Link to="/auth/forgot-password" className="text-sm text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button className="w-full" type="submit">
            Sign In
          </Button>
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/40" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full bg-background"
            onClick={() => {
              setEmail('prathamesh@example.com');
              setPassword('password123');
            }}
          >
            Fill Prathamesh Credentials (FREE)
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full bg-background mt-1"
            onClick={() => {
              setEmail('rahul@example.com');
              setPassword('password123');
            }}
          >
            Fill Rahul Credentials (PREMIUM)
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full bg-background mt-1"
            onClick={() => {
              setEmail('vikram@example.com');
              setPassword('password123');
            }}
          >
            Fill Vikram Credentials (PRO)
          </Button>
          <div className="text-center text-sm text-muted-foreground mt-4">
            Don't have an account?{' '}
            <Link to="/auth/signup" className="font-medium text-primary hover:underline">
              Create Account
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
