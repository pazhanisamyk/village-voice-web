'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, User, Phone, Mail, CheckCircle, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux';
import { setAuthUserData } from '@/store/slices/authSlice';
import { updateProfile, updateProfileImage } from '@/lib/api';
import { updateStoredUser, cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';

export default function EditProfilePage() {
    const strings = useTranslation();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const userData = useAppSelector(state => state.auth.userData);

    const [username, setUsername] = useState(userData?.username || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isImageLoading, setIsImageLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(userData?.profileImage || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);

            setIsImageLoading(true);
            const formData = new FormData();
            formData.append('profileImage', file);
            try {
                const res = await updateProfileImage(formData);
                const updatedUser = res.data || res.user || res;
                dispatch(setAuthUserData(updatedUser));
                updateStoredUser(updatedUser);
                toast.success('Profile image updated');
            } catch (error) {
                toast.error('Failed to upload image');
            } finally {
                setIsImageLoading(false);
            }
        }
    };

    const handleUpdate = async () => {
        if (!username || username.length < 4) return toast.error(strings.USERNAME_VALIDATION_LESS);
        
        setIsLoading(true);
        try {
            const res = await updateProfile({ username });
            const updatedUser = res.data || res.user || res;
            dispatch(setAuthUserData(updatedUser));
            updateStoredUser(updatedUser);
            toast.success(strings.UPDATE_SUCCESS_MSG || 'Profile updated');
            router.back();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Update failed');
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
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.EDIT_PROFILE}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Refine your community identity</p>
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
                        {/* Avatar Picker */}
                        <div className="flex flex-col items-center gap-6 text-center">
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="relative size-48 group cursor-pointer"
                            >
                                <div className="absolute -inset-2 bg-gradient-to-tr from-primary/30 to-primary/0 rounded-[3.8rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative size-full rounded-[3.5rem] p-2 bg-gradient-to-tr from-primary to-primary/40 shadow-2xl flex items-center justify-center hover:rotate-2 transition-transform duration-500">
                                    <div className="relative size-full rounded-[3.2rem] overflow-hidden bg-background border-[3px] border-white/50">
                                        {imagePreview ? (
                                            <Image src={imagePreview} alt="Avatar" fill className="object-cover" />
                                        ) : (
                                            <div className="size-full flex items-center justify-center bg-muted/30">
                                                <User size={60} className={cn("text-muted-foreground/30", isImageLoading && "animate-pulse")} />
                                            </div>
                                        )}
                                        <div className={cn(
                                            "absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center",
                                            isImageLoading && "opacity-100 bg-black/60"
                                        )}>
                                            {isImageLoading ? (
                                                <div className="size-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <Camera size={32} className="text-white" />
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {/* Floating Edit Icon */}
                                <div className="absolute -bottom-2 -right-2 size-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-2xl border-4 border-background group-hover:scale-110 transition-transform">
                                     <Camera size={18} />
                                </div>
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                            <div className="space-y-1">
                                <p className="text-xs font-black text-foreground uppercase tracking-tight">{strings.TAP_TO_CHANGE}</p>
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">High quality image recommended</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <User size={10} className="text-primary" />
                                    </div>
                                    {strings.USERNAME}
                                </label>
                                <input 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder={strings.ENTER_USERNAME}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3 opacity-60">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                        <div className="size-5 rounded-md bg-slate-100 flex items-center justify-center">
                                            <Phone size={10} className="text-slate-500" />
                                        </div>
                                        {strings.PHONE_NUMBER}
                                    </label>
                                    <div className="w-full px-8 py-5 bg-muted/60 border-2 border-transparent rounded-3xl font-black text-muted-foreground text-xs flex items-center justify-between tracking-widest">
                                        <span>+91 {userData?.phoneNumber}</span>
                                        <CheckCircle size={14} className="text-emerald-500/50" />
                                    </div>
                                </div>

                                <div className="space-y-3 opacity-60">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                        <div className="size-5 rounded-md bg-slate-100 flex items-center justify-center">
                                            <Mail size={10} className="text-slate-500" />
                                        </div>
                                        {strings.EMAIL}
                                    </label>
                                    <div className="w-full px-8 py-5 bg-muted/60 border-2 border-transparent rounded-3xl font-black text-muted-foreground text-xs flex items-center justify-between tracking-widest overflow-hidden">
                                        <span className="truncate">{userData?.email}</span>
                                        <CheckCircle size={14} className="text-emerald-500/50" />
                                    </div>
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
                                {strings.UPDATE_PROFILE}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}
