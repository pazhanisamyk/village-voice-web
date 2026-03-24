'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Box, FileText, Layout, Save, Sparkles, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { createComplaintBox, updateComplaintBox, getAllComplaintBox } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function CreateCategoryContent() {
    const strings = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get('id');

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editId) {
            const fetchEditData = async () => {
                try {
                    const res = await getAllComplaintBox();
                    const found = res.find((item: any) => item._id === editId);
                    if (found) {
                        setName(found.complaintBoxName || '');
                        setDescription(found.description || '');
                        setCategory(found.category || '');
                        setImagePreview(found.imageUrl || null);
                    }
                } catch (error) {
                    toast.error('Failed to load category data');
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

    const handleSubmit = async () => {
        if (!name.trim()) return toast.error(`${strings.COMPLAINT_BOX_NAME} ${strings.IS_REQUIRED}`);
        if (!description.trim()) return toast.error(`${strings.DESCRIPTION} ${strings.IS_REQUIRED}`);
        if (!category.trim()) return toast.error(`${strings.CATEGORY} ${strings.IS_REQUIRED}`);
        if (!selectedImage && !editId) return toast.error(`${strings.IMAGE} ${strings.IS_REQUIRED}`);

        setIsLoading(true);
        const formData = new FormData();
        formData.append('complaintBoxName', name);
        formData.append('description', description);
        formData.append('category', category);
        if (selectedImage) formData.append('image', selectedImage);
        if (editId) formData.append('id', editId);

        try {
            if (editId) {
                await updateComplaintBox(formData);
                toast.success('Category updated');
            } else {
                await createComplaintBox(formData);
                toast.success('Category created');
            }
            router.push('/admin/dashboard');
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
                        {editId ? strings.UPDATE : strings.CREATE} {strings.COMPLAINT_BOX}
                     </h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Admin Management System</p>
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
                        <div className="flex flex-col items-center gap-6">
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                    "relative size-56 rounded-[3.5rem] overflow-hidden border-4 border-dashed transition-all flex items-center justify-center group cursor-pointer",
                                    imagePreview ? "border-transparent bg-muted shadow-xl" : "border-border hover:border-primary/30 bg-muted/30 hover:bg-muted/50"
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
                                        <div className="size-20 bg-background rounded-2xl mx-auto flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform text-muted-foreground/30 group-hover:text-primary/50">
                                            <Camera size={40} strokeWidth={1.5} />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-black text-foreground uppercase tracking-widest">{strings.COMPLAINT_BOX} {strings.IMAGE}</p>
                                            <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-[0.2em] opacity-60">Icon or Representative Photo</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Box size={10} className="text-primary" />
                                    </div>
                                    {strings.COMPLAINT_BOX_NAME}
                                </label>
                                <input 
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.COMPLAINT_BOX_NAME}`}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Layout size={10} className="text-primary" />
                                    </div>
                                    {strings.CATEGORY} Key
                                </label>
                                <input 
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    disabled={!!editId}
                                    placeholder={`${strings.ENTER} ${strings.CATEGORY}`}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-black text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px] disabled:opacity-50 uppercase tracking-widest"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <FileText size={10} className="text-primary" />
                                    </div>
                                    {strings.DESCRIPTION}
                                </label>
                                <textarea 
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.DESCRIPTION}`}
                                    rows={4}
                                    className="w-full px-8 py-6 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-medium text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px] resize-none"
                                />
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button 
                                onClick={handleSubmit}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {editId ? strings.UPDATE : strings.SAVE} {strings.COMPLAINT_BOX}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}

export default function CreateCategoryPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="size-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>}>
            <CreateCategoryContent />
        </Suspense>
    );
}
