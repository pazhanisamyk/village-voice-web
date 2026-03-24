'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Send, FileText, Image as ImageIcon, Sparkles, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { createUserComplaint, getAllComplaintBox } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function AddComplaintPage() {
    const strings = useTranslation();
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [category, setCategory] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const res = await getAllComplaintBox();
                const found = res.find((item: any) => item._id === id);
                if (found) setCategory(found);
            } catch (error) {
                toast.error('Failed to load category information');
            }
        };
        fetchCategory();
    }, [id]);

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

    const handleSubmit = async () => {
        if (!title.trim()) return toast.error(`${strings.TITLE_OF_COMPLAINT} ${strings.IS_REQUIRED}`);
        if (!description.trim()) return toast.error(`${strings.DESCRIPTION} ${strings.IS_REQUIRED}`);
        if (!selectedImage) return toast.error(`${strings.IMAGE} ${strings.IS_REQUIRED}`);

        setIsLoading(true);
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('category', category?.category || '');
        formData.append('status', 'unresolved');
        formData.append('image', selectedImage);

        try {
            await createUserComplaint(formData);
            toast.success('Complaint submitted successfully');
            router.push('/user/dashboard');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to submit complaint');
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
                        {strings.ADD} {strings.COMPLAINT}
                     </h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">
                        Reporting for: <span className="text-primary italic">{category?.category || 'General'}</span>
                     </p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/5 via-transparent to-primary/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-10 md:p-14 relative overflow-hidden">
                    <div className="space-y-10">
                        <div className="space-y-8">
                             {/* Form Fields */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <FileText size={10} className="text-primary" />
                                    </div>
                                    {strings.TITLE_OF_COMPLAINT}
                                </label>
                                <input 
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.TITLE_OF_COMPLAINT}`}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder-gray-300 placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Send size={10} className="text-primary" />
                                    </div>
                                    {strings.DESCRIPTION}
                                </label>
                                <textarea 
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.DESCRIPTION}`}
                                    rows={5}
                                    className="w-full px-8 py-6 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-medium text-foreground placeholder-gray-300 placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px] resize-none"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <ImageIcon size={10} className="text-primary" />
                                    </div>
                                    Evidence {strings.IMAGE}
                                </label>
                                
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className={cn(
                                        "relative aspect-video w-full rounded-[2.5rem] overflow-hidden border-2 border-dashed transition-all flex items-center justify-center group cursor-pointer",
                                        imagePreview ? "border-transparent bg-muted" : "border-border hover:border-primary/30 bg-muted/30 hover:bg-muted/50"
                                    )}
                                >
                                    {imagePreview ? (
                                        <>
                                            <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                                            <button 
                                                onClick={removeImage}
                                                className="absolute top-4 right-4 p-2 bg-black/60 text-white rounded-full hover:bg-destructive transition-colors shrink-0 z-20"
                                            >
                                                <X size={16} />
                                            </button>
                                        </>
                                    ) : (
                                        <div className="text-center space-y-3">
                                            <div className="size-16 bg-background rounded-2xl mx-auto flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform text-muted-foreground/30 group-hover:text-primary/50">
                                                <Camera size={32} strokeWidth={1.5} />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-foreground uppercase tracking-widest">Click to upload evidence</p>
                                                <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-[0.2em] opacity-60">PNG, JPG or WEBP max 5MB</p>
                                            </div>
                                        </div>
                                    )}
                                    <input 
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageChange}
                                        accept="image/*"
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button 
                                onClick={handleSubmit}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {strings.SUBMIT}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}
