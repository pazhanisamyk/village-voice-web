'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Eye, EyeOff, ShieldCheck, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { forgotPassword, sendOtp, verifyOtp } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import OTPInput from '@/components/common/OTPInput';
import { toast } from 'sonner';

function ForgotPasswordContent() {
    const strings = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [step, setStep] = useState<'form' | 'otp'>('form');
    const [email, setEmail] = useState(searchParams.get('email') || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const validateEmail = (email: string) => {
        return String(email)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    const isValidPassword = (text: string) => {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(text);
    };

    const handleAction = async () => {
        if (step === 'form') {
            const normalizedEmail = email.toLowerCase().trim();
            if (!normalizedEmail) return toast.error(`${strings.EMAIL} ${strings.IS_REQUIRED}`);
            if (!validateEmail(normalizedEmail)) return toast.error(strings.EMAIL_ERROR || 'Invalid email format');
            if (!password) return toast.error(`${strings.PASSWORD} ${strings.IS_REQUIRED}`);
            if (!isValidPassword(password)) return toast.error(strings.PASSWORD_ERROR);
            if (password !== confirmPassword) return toast.error(strings.SIGN_UP_PASSWORD_MATCH_ERROR);

            setIsLoading(true);
            try {
                await sendOtp({ email: normalizedEmail, type: 'forgot_password' });
                toast.success(`OTP sent to ${normalizedEmail}`);
                setStep('otp');
            } catch (error: any) {
                toast.error(error?.response?.data?.message || 'Failed to send OTP');
            } finally {
                setIsLoading(false);
            }
        } else if (step === 'otp') {
            const normalizedEmail = email.toLowerCase().trim();
            const otpCode = otpValues.join('');
            if (otpCode.length < 6) return toast.error('Please enter complete OTP');

            setIsLoading(true);
            try {
                await verifyOtp({ email: normalizedEmail, otp: otpCode });
                await forgotPassword({ newPassword: password, email: normalizedEmail });
                toast.success(strings.SUCCESS_MSG || 'Password reset successful');
                router.push('/login');
            } catch (error: any) {
                toast.error(error?.response?.data?.message || 'Verification failed. Please try again.');
            } finally {
                setIsLoading(false);
            }
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
             {/* Background Gradient elements */}
             <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[150px] rounded-full" />
            </div>

            <Button 
                variant="ghost" 
                onClick={() => step === 'otp' ? setStep('form') : router.push('/login')}
                className="absolute top-8 left-8 z-20 rounded-xl"
            >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-lg"
            >
                <Card className="border-none shadow-2xl shadow-primary/5 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="text-center pt-12 pb-8 bg-primary/5 border-b border-primary/5">
                        <div className="mx-auto w-16 h-16 bg-white dark:bg-card rounded-2xl shadow-xl flex items-center justify-center mb-6 border border-primary/10">
                            <ShieldCheck className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="text-3xl font-black text-primary tracking-tight uppercase">VCB</CardTitle>
                        <CardDescription className="text-xs font-black uppercase tracking-[0.2em] mt-2 opacity-80">
                            {strings.RESET_PASSWORD}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-8 md:p-10 space-y-8">
                        <AnimatePresence mode="wait">
                            {step === 'form' ? (
                                <motion.div 
                                    key="form-step"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <div className="p-4 rounded-2xl bg-muted/50 border border-muted-foreground/10 mb-6">
                                        <p className="font-bold text-muted-foreground leading-relaxed italic text-sm text-center">
                                            {strings.PLEASE_REMEMBER} <span className="text-primary font-black">{strings.PASSWORD}</span> {strings.YOU_SET_BELOW}
                                        </p>
                                    </div>

                                    <Input 
                                        label={strings.EMAIL}
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder={strings.ENTER_EMAIL}
                                        icon={<Mail className="size-4" />}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="relative group">
                                            <Input 
                                                label={strings.PASSWORD}
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder={`${strings.ENTER} ${strings.PASSWORD}`}
                                                className="pr-10"
                                            />
                                            <button 
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 bottom-3 text-muted-foreground hover:text-primary transition-colors"
                                            >
                                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>

                                        <div className="relative group">
                                            <Input 
                                                label="Confirm Password"
                                                type={showConfirm ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder={strings.CONFIRM}
                                                className="pr-10"
                                            />
                                            <button 
                                                onClick={() => setShowConfirm(!showConfirm)}
                                                className="absolute right-3 bottom-3 text-muted-foreground hover:text-primary transition-colors"
                                            >
                                                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div 
                                    key="otp-step"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-10"
                                >
                                    <div className="text-center space-y-4">
                                        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 animate-in zoom-in" />
                                        <div className="space-y-1">
                                            <p className="text-muted-foreground font-bold">{strings.WE_SENT_TO}</p>
                                            <p className="text-foreground font-black text-xl">{email}</p>
                                        </div>
                                        <p className="text-xs text-muted-foreground font-black uppercase tracking-widest">{strings.PLEASE_ENTER_BELOW}</p>
                                    </div>
                                    
                                    <div className="flex justify-center scale-110 md:scale-125 my-8">
                                        <OTPInput value={otpValues} onChange={setOtpValues} />
                                    </div>

                                    <Button 
                                        variant="ghost"
                                        onClick={() => setStep('form')}
                                        className="w-full text-xs font-black text-primary uppercase tracking-widest hover:bg-primary/5"
                                    >
                                        <ArrowLeft className="mr-2 h-3 w-3" />
                                        {strings.BACK_TO_FORM || "BACK TO FORM"}
                                    </Button>
                                </motion.div>
                            )
                            }
                        </AnimatePresence>

                        <div className="pt-4">
                            <Button 
                                onClick={handleAction}
                                isLoading={isLoading}
                                size="lg"
                                className="w-full text-base rounded-2xl h-16 font-black uppercase tracking-widest mt-4 shadow-xl shadow-primary/20"
                            >
                                {step === 'form' ? strings.CHANGE_PASSWORD : strings.VERIFY_OTP}
                            </Button>
                        </div>

                        <div className="text-center pt-8 border-t border-border/50">
                             <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mb-4">{strings.REMEMBER_PASSWORD}</p>
                            <Button 
                                variant="outline"
                                onClick={() => router.push('/login')} 
                                className="font-black uppercase tracking-widest text-xs rounded-xl px-10 border-2"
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

export default function ForgotPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="h-10 w-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        }>
            <ForgotPasswordContent />
        </Suspense>
    );
}
