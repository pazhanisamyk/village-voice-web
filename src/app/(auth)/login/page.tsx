'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { useTranslation } from '@/hooks/useTranslation';
import { login } from '@/lib/api';
import { useAppDispatch } from '@/hooks/useRedux';
import { setAuthUserData } from '@/store/slices/authSlice';
import { setUserData } from '@/lib/utils';
import { toast } from 'sonner';

export default function LoginPage() {
    const strings = useTranslation();
    const router = useRouter();
    const dispatch = useAppDispatch();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const isEmail = (text: string) => {
        const emailRegex = /^[a-z][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/;
        return emailRegex.test(text);
    };

    const isValidPassword = (text: string) => {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(text);
    };

    const handleLogin = async () => {
        const normalizedEmail = email.toLowerCase().trim();
        if (!normalizedEmail) return toast.error(`${strings.EMAIL} ${strings.IS_REQUIRED}`);
        if (!isEmail(normalizedEmail)) return toast.error(strings.EMAIL_VALIDATION);
        if (!password) return toast.error(`${strings.PASSWORD} ${strings.IS_REQUIRED}`);
        if (!isValidPassword(password)) return toast.error(strings.VALID_PASSWORD_ERROR);

        setIsLoading(true);
        try {
            const res = await login({ email: normalizedEmail, password });
            const payload = res?.data || res;
            
            toast.success(payload?.message || 'Logged in successfully');
            setUserData(payload);
            
            const userRole = payload?.role || payload?._doc?.role;
            dispatch(setAuthUserData(payload?.user || payload?._doc || payload));
            
            if (userRole === 'user') {
                router.push('/user/dashboard');
            } else {
                router.push('/admin/dashboard');
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
            {/* Ambient Background Gradient */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[150px] rounded-full" />
            </div>

            <Button 
                variant="ghost" 
                onClick={() => router.push('/')}
                className="absolute top-8 left-8 z-20 rounded-xl"
            >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-md"
            >
                <Card className="border-none shadow-2xl shadow-primary/5 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="text-center pt-12 pb-8 bg-primary/5 border-b border-primary/5">
                        <div className="mx-auto w-20 h-20 bg-white dark:bg-card rounded-2xl shadow-xl flex items-center justify-center mb-6 border border-primary/10 group">
                            <Image 
                                src="/images/Img/transparent_logo.png" 
                                alt="Logo" 
                                width={50} 
                                height={50} 
                                className="object-contain group-hover:scale-110 transition-transform duration-500" 
                            />
                        </div>
                        <CardTitle className="text-3xl font-black text-primary tracking-tight uppercase">VCB LOGIN</CardTitle>
                        <CardDescription className="text-xs font-black uppercase tracking-[0.2em] mt-2 opacity-80">
                            {strings.WELCOME_MSG}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-8 md:p-10 space-y-8">
                        <div className="space-y-6">
                            <Input 
                                label={strings.EMAIL}
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={`${strings.ENTER} ${strings.EMAIL}`}
                                icon={<Mail className="size-4" />}
                            />

                            <div className="space-y-1 relative group">
                                <div className="flex justify-between items-center mb-1 pr-1">
                                    <label className="text-sm font-semibold text-muted-foreground group-focus-within:text-primary transition-colors">
                                        {strings.PASSWORD}
                                    </label>
                                    <Button 
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.push('/forgot-password')}
                                        className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-transparent hover:underline"
                                    >
                                        {strings.FORGET}?
                                    </Button>
                                </div>
                                <div className="relative">
                                    <Input 
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder={`${strings.ENTER} ${strings.PASSWORD}`}
                                        icon={<Lock className="size-4" />}
                                        className="pr-12"
                                    />
                                    <button 
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button 
                                onClick={handleLogin}
                                isLoading={isLoading}
                                size="lg"
                                className="w-full text-base rounded-2xl h-16 font-black uppercase tracking-widest mt-4 shadow-xl shadow-primary/20 group"
                            >
                                <LogIn className="mr-2 h-5 w-5 opacity-80 group-hover:scale-110 transition-transform" />
                                {strings.SIGN_IN}
                            </Button>
                        </div>

                        <div className="text-center pt-8 border-t border-border/50">
                            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mb-4">{strings.NEW_USER}?</p>
                            <Button 
                                variant="outline"
                                onClick={() => router.push('/signup')} 
                                className="font-black uppercase tracking-widest text-xs rounded-xl px-10 border-2"
                            >
                                {strings.SIGN_UP}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </main>
    );
}
