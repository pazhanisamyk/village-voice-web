'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import CustomButton from '@/components/common/CustomButton';
import OTPInput from '@/components/common/OTPInput';
import { useTranslation } from '@/hooks/useTranslation';
import { verifyOtp, signUp, sendOtp } from '@/lib/api';
import { toast } from 'sonner';

function VerifyOTPContent() {
    const strings = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const email = searchParams.get('email') || '';
    const type = searchParams.get('type') || 'signup';

    const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
    const [isLoading, setIsLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(120);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const handleVerify = async () => {
        if (otp.some(v => !v)) return toast.error('Please enter complete OTP');

        setIsLoading(true);
        try {
            const otpCode = otp.join('');
            await verifyOtp({ email, otp: otpCode });
            
            if (type === 'signup') {
                const signupDataStr = localStorage.getItem('temp_signup_data');
                if (signupDataStr) {
                    const signupData = JSON.parse(signupDataStr);
                    await signUp(signupData);
                    localStorage.removeItem('temp_signup_data');
                    toast.success('Account created successfully');
                    router.push('/login');
                }
            } else if (type === 'forgot') {
                router.push(`/reset-password?email=${encodeURIComponent(email)}`);
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Verification failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (timeLeft > 0) return;
        setIsLoading(true);
        try {
            await sendOtp({ email });
            toast.success('OTP resent');
            setTimeLeft(120);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#f8fafc] relative">
             <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-30">
                <Image src="/images/Img/gradient.png" alt="gradient" fill className="object-cover" />
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-md bg-white p-10 rounded-[3rem] shadow-2xl border border-gray-100/50 space-y-10"
            >
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6 p-4 bg-blue-50 rounded-3xl">
                         <Image src="/images/Img/transparent_logo.png" alt="Logo" fill className="object-contain" />
                    </div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight">{strings.OTP_VERIFICATION}</h1>
                    <p className="text-gray-500 mt-4 leading-relaxed">
                        {strings.WE_SENT_TO} <span className="font-black text-[#1E88E5]">{email}</span>. <br/>{strings.PLEASE_ENTER_BELOW}
                    </p>
                </div>

                <div className="py-2">
                    <OTPInput value={otp} onChange={setOtp} />
                </div>

                <div className="flex flex-col items-center gap-6">
                    <div className="flex items-center gap-3 px-6 py-3 bg-gray-50 rounded-2xl border border-gray-100 transition-colors">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{strings.RESEND_OTP_MSG}</span>
                        <button 
                            onClick={handleResend}
                            disabled={timeLeft > 0}
                            className={`text-sm font-black uppercase tracking-widest ${timeLeft > 0 ? 'text-gray-300' : 'text-[#1E88E5] hover:scale-105 transition-transform'}`}
                        >
                            {timeLeft > 0 ? formatTime(timeLeft) : strings.RESEND_OTP}
                        </button>
                    </div>

                    <div className="w-full">
                        <CustomButton 
                            onPress={handleVerify}
                            title={strings.VERIFY_OTP}
                            gradientColors={['#FF4C4C', '#FF4C4C']}
                            isLoading={isLoading}
                            className="py-5 shadow-xl shadow-red-100 rounded-2xl font-black uppercase tracking-widest"
                        />
                    </div>

                    <div className="text-center pt-4 border-t border-gray-50 w-full space-y-3">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{strings.REMEMBER_PASSWORD}?</p>
                        <button 
                            onClick={() => router.push('/login')} 
                            className="text-[#1E88E5] font-black uppercase tracking-widest text-xs hover:underline"
                        >
                            {strings.SIGN_IN}
                        </button>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}

export default function VerifyOTPPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <VerifyOTPContent />
        </Suspense>
    );
}
