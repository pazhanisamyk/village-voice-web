'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Mail, User, Phone, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { useTranslation } from '@/hooks/useTranslation';
import { sendOtp } from '@/lib/api';
import { toast } from 'sonner';

export default function SignupPage() {
    const strings = useTranslation();
    const router = useRouter();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const isEmail = (text: string) => {
        const emailRegex = /^[a-z][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/;
        return emailRegex.test(text);
    };

    const isPhoneNumber = (text: string) => {
        const phoneRegex = /^[6-9]\d{9}$/;
        return phoneRegex.test(text) && text.length === 10;
    };

    const isUsername = (text: string) => {
        const nameRegex = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
        return nameRegex.test(text);
    };

    const isValidPassword = (text: string) => {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(text);
    };

    const handleSignup = async () => {
        const normalizedEmail = email.toLowerCase().trim();
        if (!username) return toast.error(`${strings.USERNAME} ${strings.IS_REQUIRED}`);
        if (username.length < 4) return toast.error(strings.USERNAME_VALIDATION_LESS);
        if (!isUsername(username)) return toast.error(strings.USERNAME_VALIDATION_LETTERS_ONLY);
        if (username.length > 15) return toast.error(strings.USERNAME_VALIDATION_MORE);
        if (!isEmail(normalizedEmail)) return toast.error(strings.EMAIL_VALIDATION);
        if (!isPhoneNumber(phoneNumber)) return toast.error(strings.VALID_PHONE_NUMBER_ERROR);
        if (!password) return toast.error(`${strings.PASSWORD} ${strings.IS_REQUIRED}`);
        if (!isValidPassword(password)) return toast.error(strings.PASSWORD_ERROR);
        if (!confirmPassword) return toast.error(`${strings.CONFIRM} ${strings.PASSWORD} ${strings.IS_REQUIRED}`);
        if (password !== confirmPassword) return toast.error(strings.SIGN_UP_PASSWORD_MATCH_ERROR);

        setIsLoading(true);
        try {
            await sendOtp({ email: normalizedEmail, type: 'signup' });
            toast.success('OTP sent to your email');
            
            const signupData = { username, email: normalizedEmail, phoneNumber, password };
            localStorage.setItem('temp_signup_data', JSON.stringify(signupData));
            
            router.push(`/verify-otp?email=${encodeURIComponent(normalizedEmail)}&type=signup`);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Error sending OTP');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[100px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[100px] rounded-full" />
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
                    <CardHeader className="text-center pt-10 pb-6">
                        <CardTitle className="text-4xl font-black text-primary tracking-tight">Create Account</CardTitle>
                        <CardDescription className="text-xs font-black uppercase tracking-[0.2em] mt-2 opacity-70">
                            {strings.WELCOME_MSG}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="px-8 pb-10 space-y-6">
                        <div className="space-y-4">
                            <Input
                                label={strings.USERNAME}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder={strings.ENTER_USERNAME}
                                icon={<User className="size-4" />}
                            />

                            <Input
                                type="email"
                                label={strings.EMAIL}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={strings.ENTER_EMAIL}
                                icon={<Mail className="size-4" />}
                            />

                            <Input
                                type="tel"
                                label={strings.PHONE_NUMBER}
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder={strings.ENTER_PHONE}
                                icon={<Phone className="size-4" />}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1 relative group">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        label={strings.PASSWORD}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pr-10"
                                    />
                                    <button 
                                        onClick={() => setShowPassword(!showPassword)} 
                                        className="absolute right-3 bottom-3 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                <div className="space-y-1 relative group">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        label={strings.CONFIRM}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="pr-10"
                                    />
                                    <button 
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                                        className="absolute right-3 bottom-3 text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            
                            <p className="text-[10px] font-bold text-muted-foreground/60 italic pb-2 uppercase tracking-tight leading-relaxed">
                                {strings.PASSWORD_INFO}
                            </p>

                            <Button 
                                onClick={handleSignup}
                                isLoading={isLoading}
                                size="lg"
                                className="w-full text-base rounded-2xl h-14 font-black uppercase tracking-widest mt-4"
                            >
                                {strings.SIGN_UP}
                            </Button>
                        </div>

                        <div className="text-center pt-8 border-t border-border/50">
                            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mb-3">{strings.OLD_USER}?</p>
                            <Button 
                                variant="ghost"
                                onClick={() => router.push('/login')} 
                                className="text-primary font-black uppercase tracking-widest text-xs hover:bg-primary/5 rounded-xl px-8"
                            >
                                {strings.SIGN_IN}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </main>
    );
}
