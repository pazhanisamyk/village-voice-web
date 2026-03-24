'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { changePassword } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';

export default function ChangePasswordPage() {
    const strings = useTranslation();
    const router = useRouter();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const isValidPassword = (text: string) => {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(text);
    };

    const handleUpdate = async () => {
        if (!currentPassword) return toast.error(`${strings.OLD} ${strings.PASSWORD} ${strings.IS_REQUIRED}`);
        if (!isValidPassword(currentPassword)) return toast.error(`${strings.OLD} ${strings.PASSWORD_ERROR}`);
        if (!newPassword) return toast.error(`${strings.NEW} ${strings.PASSWORD} ${strings.IS_REQUIRED}`);
        if (!isValidPassword(newPassword)) return toast.error(`${strings.NEW} ${strings.PASSWORD_ERROR}`);
        if (newPassword !== confirmPassword) return toast.error(strings.PASSWORD_MATCH_ERROR);

        setIsLoading(true);
        try {
            await changePassword({ currentPassword, newPassword });
            toast.success(strings.SUCCESS_MSG || 'Password updated successfully');
            router.back();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to change password');
        } finally {
            setIsLoading(false);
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
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.CHANGE_PASSWORD}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Secure your account credentials</p>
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
                                <ShieldCheck size={48} strokeWidth={1.5} />
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-black text-foreground uppercase tracking-tight">Security Update</p>
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Maintain your account protection</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Lock size={10} className="text-primary" />
                                    </div>
                                    {strings.OLD} {strings.PASSWORD}
                                </label>
                                <div className="relative group">
                                    <input 
                                        type={showCurrent ? "text" : "password"}
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        placeholder={`${strings.ENTER} ${strings.OLD} ${strings.PASSWORD}`}
                                        className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                    />
                                    <button 
                                        onClick={() => setShowCurrent(!showCurrent)}
                                        className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground/30 hover:text-primary transition-colors"
                                    >
                                        {showCurrent ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Lock size={10} className="text-primary" />
                                    </div>
                                    {strings.NEW} {strings.PASSWORD}
                                </label>
                                <div className="relative group">
                                    <input 
                                        type={showNew ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder={`${strings.ENTER} ${strings.NEW} ${strings.PASSWORD}`}
                                        className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                    />
                                    <button 
                                        onClick={() => setShowNew(!showNew)}
                                        className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground/30 hover:text-primary transition-colors"
                                    >
                                        {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Lock size={10} className="text-primary" />
                                    </div>
                                    {strings.CONFIRM} {strings.PASSWORD}
                                </label>
                                <div className="relative group">
                                    <input 
                                        type={showConfirm ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder={`${strings.CONFIRM} ${strings.YOUR} ${strings.PASSWORD}`}
                                        className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                    />
                                    <button 
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground/30 hover:text-primary transition-colors"
                                    >
                                        {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button 
                                onClick={handleUpdate}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {strings.CHANGE_PASSWORD}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}
