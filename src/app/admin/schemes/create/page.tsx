'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Landmark, Globe, FileText, Save, Sparkles, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { createScheme, updateScheme, getAllSchemes } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function CreateSchemeContent() {
    const strings = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get('id');

    const [schemeName, setSchemeName] = useState('');
    const [schemeUrl, setSchemeUrl] = useState('');
    const [schemeDesc, setSchemeDesc] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editId) {
            const fetchEditData = async () => {
                try {
                    const res = await getAllSchemes();
                    const found = res.find((item: any) => item._id === editId);
                    if (found) {
                        setSchemeName(found.schemeName || '');
                        setSchemeUrl(found.schemeUrl || '');
                        setSchemeDesc(found.schemeDesc || '');
                        setImagePreview(found.imageUrl || null);
                    }
                } catch (error) {
                    toast.error('Failed to load scheme data');
                }
            };
            fetchEditData();
        }
    }, [editId]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const removeImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const isValidUrl = (url: string) => {
        try {
            new URL(url);
            return true;
        } catch (_) {
            return false;
        }
    };

    const handleSubmit = async () => {
        if (!schemeName.trim()) return toast.error(`${strings.SCHEME_NAME || 'Scheme Name'} ${strings.IS_REQUIRED}`);
        if (!schemeUrl.trim()) return toast.error(`${strings.SCHEME_URL || 'Scheme URL'} ${strings.IS_REQUIRED}`);
        if (!isValidUrl(schemeUrl)) return toast.error('Please enter a valid URL (e.g. https://google.com)');
        if (!schemeDesc.trim()) return toast.error(`${strings.SCHEME_DESC || 'Scheme Description'} ${strings.IS_REQUIRED}`);
        if (!selectedImage && !editId) return toast.error(`${strings.IMAGE} ${strings.IS_REQUIRED}`);

        setIsLoading(true);
        const formData = new FormData();
        formData.append('schemeName', schemeName);
        formData.append('schemeUrl', schemeUrl);
        formData.append('schemeDesc', schemeDesc);
        if (selectedImage) formData.append('image', selectedImage);
        if (editId) formData.append('id', editId);

        try {
            if (editId) {
                await updateScheme(formData);
                toast.success('Government scheme updated successfully');
            } else {
                await createScheme(formData);
                toast.success('Government scheme created successfully');
            }
            router.push('/admin/schemes');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Action failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container size="lg" className="py-12 space-y-10">
            <header className="flex items-center gap-6 relative">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all h-12 w-12 shrink-0"
                >
                    <ArrowLeft size={20} />
                </Button>
                <div>
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">
                        {editId ? (strings.UPDATE_SCHEME || 'Update Scheme') : (strings.CREATE_SCHEME || 'Create Scheme')}
                     </h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Admin Management System</p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-red-500/5 via-transparent to-red-500/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-10 md:p-14 relative overflow-hidden">
                    <div className="space-y-10">
                        {/* Image Banner Upload */}
                        <div className="flex flex-col items-center gap-6">
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                    "relative w-full max-w-md aspect-[16/9] rounded-[2rem] overflow-hidden border-4 border-dashed transition-all flex items-center justify-center group cursor-pointer",
                                    imagePreview ? "border-transparent bg-muted shadow-xl" : "border-border hover:border-red-500/30 bg-muted/30 hover:bg-muted/50"
                                )}
                            >
                                {imagePreview ? (
                                    <>
                                        <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                                        <button 
                                            onClick={removeImage}
                                            className="absolute top-4 right-4 p-2 bg-black/60 text-white rounded-full hover:bg-destructive transition-colors z-20"
                                        >
                                            <X size={16} />
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-center space-y-3">
                                        <div className="size-16 bg-background rounded-2xl mx-auto flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform text-muted-foreground/30 group-hover:text-red-500/50">
                                            <Camera size={32} strokeWidth={1.5} />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-black text-foreground uppercase tracking-widest">{strings.SCHEME_IMAGE || 'Scheme Banner Image'}</p>
                                            <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-[0.2em] opacity-60">Aspect ratio 16:9 recommended</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                        </div>

                        {/* Text Fields */}
                        <div className="space-y-8">
                            {/* Scheme Name */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                        <Landmark size={10} className="text-red-500" />
                                    </div>
                                    {strings.SCHEME_NAME || 'Scheme Name'}
                                </label>
                                <input 
                                    value={schemeName}
                                    onChange={(e) => setSchemeName(e.target.value)}
                                    placeholder={strings.ENTER_SCHEME_NAME || 'Enter Scheme Name'}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            {/* Scheme URL */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                        <Globe size={10} className="text-red-500" />
                                    </div>
                                    {strings.SCHEME_URL || 'Scheme URL'}
                                </label>
                                <input 
                                    value={schemeUrl}
                                    onChange={(e) => setSchemeUrl(e.target.value)}
                                    placeholder={strings.ENTER_SCHEME_URL || 'Enter Scheme URL (e.g. https://...)'}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-medium text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            {/* Scheme Description */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                        <FileText size={10} className="text-red-500" />
                                    </div>
                                    {strings.SCHEME_DESC || 'Scheme Description'}
                                </label>
                                <textarea 
                                    value={schemeDesc}
                                    onChange={(e) => setSchemeDesc(e.target.value)}
                                    placeholder={strings.ENTER_SCHEME_DESC || 'Enter Scheme Description'}
                                    rows={5}
                                    className="w-full px-8 py-6 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-medium text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px] resize-none"
                                />
                            </div>
                        </div>

                        {/* Submit button */}
                        <div className="pt-6">
                            <Button 
                                onClick={handleSubmit}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-red-500/20 bg-red-500 hover:bg-red-600 text-white group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {editId ? (strings.UPDATE_SCHEME || 'Update Scheme') : (strings.CREATE_SCHEME || 'Create Scheme')}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}

export default function CreateSchemePage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="size-8 border-4 border-red-200 border-t-red-500 rounded-full animate-spin" /></div>}>
            <CreateSchemeContent />
        </Suspense>
    );
}
