'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, ShieldCheck, MailWarning, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { updateProfile, sendOtp, verifyOtp } from '@/lib/api';
import { setAuthUserData } from '@/store/slices/authSlice';
import { updateStoredUser } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import OTPInput from '@/components/common/OTPInput';
import { toast } from 'sonner';

export default function ChangeEmailPage() {
    const strings = useTranslation();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const userData = useAppSelector(state => state.auth.userData);

    const [newEmail, setNewEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
    const [showOTP, setShowOTP] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const validateEmail = (email: string) => {
        return String(email)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    const handleAction = async () => {
        if (!showOTP) {
            if (!newEmail) return toast.error(`${strings.EMAIL} ${strings.IS_REQUIRED}`);
            if (!validateEmail(newEmail)) return toast.error(strings.EMAIL_ERROR);
            if (newEmail !== confirmEmail) return toast.error(strings.EMAIL_MATCH_ERROR || "Emails do not match");

            setIsLoading(true);
            try {
                const res = await sendOtp({ email: newEmail, type: 'change_email' });
                toast.success(res.message || `OTP sent to ${newEmail}`);
                setShowOTP(true);
            } catch (error: any) {
                toast.error(error?.response?.data?.message || 'Failed to send OTP');
            } finally {
                setIsLoading(false);
            }
        } else {
            const otpCode = otpValues.join('');
            if (otpCode.length < 6) return toast.error('Please enter complete OTP');

            setIsLoading(true);
            try {
                // Verify OTP first
                await verifyOtp({ email: newEmail, otp: otpCode });
                
                // Then update profile
                const res = await updateProfile({ 
                    username: userData?.username,
                    email: newEmail 
                });
                
                const updatedUser = res.user || res;
                dispatch(setAuthUserData(updatedUser));
                updateStoredUser(updatedUser);
                toast.success('Email updated successfully');
                router.back();
            } catch (error: any) {
                toast.error(error?.response?.data?.message || 'Verification failed');
            } finally {
                setIsLoading(false);
            }
        }
    };

    return (
        <Container size="lg" className="py-12 space-y-10">
            <header className="flex items-center gap-6 relative group">
                <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all h-12 w-12 shrink-0"
                >
                    <ArrowLeft size={20} />
                </Button>
                <div>
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.CHANGE_EMAIL}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Security verification required</p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/5 via-transparent to-primary/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-10 md:p-14 relative overflow-hidden">
                    <div className="space-y-12">
                         <div className="flex flex-col items-center gap-4 text-center">
                            <div className="size-28 bg-primary/5 rounded-[2.5rem] flex items-center justify-center text-primary shadow-inner">
                                <MailWarning size={48} strokeWidth={1.5} />
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-black text-foreground uppercase tracking-tight">
                                    {showOTP ? strings.OTP_VERIFICATION : "Email Update"}
                                </p>
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Updating your primary contact</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            {!showOTP ? (
                                <>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                            <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                                <Mail size={10} className="text-primary" />
                                            </div>
                                            {strings.CURRENT} {strings.EMAIL}
                                        </label>
                                        <div className="w-full px-8 py-5 bg-muted/20 border-2 border-dashed border-border/50 rounded-3xl font-black text-muted-foreground text-xs tracking-widest">
                                            {userData?.email}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                            <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                                <Mail size={10} className="text-primary" />
                                            </div>
                                            {strings.NEW} {strings.EMAIL}
                                        </label>
                                        <input 
                                            type="email"
                                            value={newEmail}
                                            onChange={(e) => setNewEmail(e.target.value)}
                                            placeholder={`${strings.ENTER} ${strings.NEW} ${strings.EMAIL}`}
                                            className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                            <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                                <ShieldCheck size={10} className="text-primary" />
                                            </div>
                                            {strings.CONFIRM} {strings.EMAIL}
                                        </label>
                                        <input 
                                            type="email"
                                            value={confirmEmail}
                                            onChange={(e) => setConfirmEmail(e.target.value)}
                                            placeholder={`${strings.CONFIRM} ${strings.NEW} ${strings.EMAIL}`}
                                            className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                        />
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-10">
                                    <div className="text-center space-y-3 bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{strings.WE_SENT_TO}</p>
                                        <p className="text-xl font-black text-foreground tracking-tight">{newEmail}</p>
                                        <p className="text-[9px] font-black text-primary/60 uppercase tracking-[0.24em] pt-2">{strings.PLEASE_ENTER_BELOW}</p>
                                    </div>
                                    
                                    <div className="py-2 scale-110">
                                        <OTPInput 
                                            value={otpValues}
                                            onChange={setOtpValues}
                                            length={6}
                                        />
                                    </div>

                                    <div className="text-center pt-2">
                                        <button 
                                            onClick={() => setShowOTP(false)}
                                            className="text-[10px] font-black text-primary uppercase tracking-[0.2em] hover:underline transition-all"
                                        >
                                            ← Change email address
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-6">
                            <Button 
                                onClick={handleAction}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {showOTP ? strings.VERIFY_OTP : strings.SAVE}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}
