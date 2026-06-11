import { Link } from 'react-router-dom';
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

export function ForgotPasswordPage() {
  return (
    <Card className="w-full">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold tracking-tight">Reset password</CardTitle>
        <CardDescription>
          Enter your email address and we will send you a reset link
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium leading-none" htmlFor="email">
            Email
          </label>
          <Input id="email" type="email" placeholder="prathamesh@example.com" />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <Button className="w-full" asChild>
          <Link to="/auth/signin">Send Reset Link</Link>
        </Button>
        <div className="text-center text-sm text-muted-foreground mt-4">
          Remember your password?{' '}
          <Link to="/auth/signin" className="font-medium text-primary hover:underline">
            Back to Sign In
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
