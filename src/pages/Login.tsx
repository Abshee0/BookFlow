import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Building2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = auth.login(email, password);
    
    if (user) {
      toast({
        title: 'Welcome back!',
        description: `Logged in as ${user.name} (${auth.getRoleLabel(user.role)})`,
      });
      navigate('/dashboard');
    } else {
      toast({
        title: 'Login failed',
        description: 'Invalid email or password',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <img src="Logo-Light-Big.png" alt="Logo" className='w-72' />
          </div>
          <CardDescription>
            Sign in with a demo account to explore
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@demo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Any password for demo"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </form>
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">Demo Accounts:</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Admin</p>
                <p>admin@demo.com</p>
                <p className="text-[10px]">Full access</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Accountant</p>
                <p>accountant@demo.com</p>
                <p className="text-[10px]">Finance only</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Manager</p>
                <p>manager@demo.com</p>
                <p className="text-[10px]">Operations + Reports</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Field User</p>
                <p>field@demo.com</p>
                <p className="text-[10px]">Limited access</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
