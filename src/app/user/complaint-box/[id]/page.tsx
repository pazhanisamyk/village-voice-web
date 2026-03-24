'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Ruler, Info, Sparkles, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllComplaintBox } from '@/lib/api';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function CategoryDetailsPage() {
    const strings = useTranslation();
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [category, setCategory] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getAllComplaintBox();
                const found = res.find((item: any) => item._id === id);
                if (found) setCategory(found);
                else toast.error('Category not found');
            } catch (error) {
                toast.error('Failed to load category details');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (isLoading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
            <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-muted-foreground font-bold animate-pulse">Syncing data...</p>
        </div>
    );

    if (!category) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
            <div className="size-20 bg-destructive/10 text-destructive rounded-3xl flex items-center justify-center">
                <Info size={40} />
            </div>
            <h1 className="text-2xl font-black text-foreground uppercase tracking-tight">Category not found</h1>
            <Button onClick={() => router.back()} variant="outline" className="rounded-2xl px-8 uppercase font-black text-xs tracking-widest border-2">
                Return to Dashboard
            </Button>
        </div>
    );

    const rules = [
        strings.RULE_ONE,
        strings.RULE_TWO,
        strings.RULE_THREE,
        strings.RULE_FOUR,
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-24">
            {/* Header */}
            <header className="flex items-center gap-6 px-4">
                <Button 
                    variant="outline"
                    size="icon"
                    onClick={() => router.back()}
                    className="size-14 rounded-2xl border-2 hover:border-primary/30 transition-all shadow-xl bg-card"
                >
                    <ArrowLeft size={24} />
                </Button>
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-4xl font-black text-foreground uppercase tracking-tighter leading-none">{category.category}</h1>
                    <div className="flex items-center gap-2">
                         <Badge variant="secondary" className="font-black uppercase tracking-widest text-[9px] py-0.5 px-2 bg-primary/5 text-primary border-primary/10">
                            Community Channel
                         </Badge>
                    </div>
                </div>
            </header>

            {/* Main Content Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-primary/5 rounded-[4rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none overflow-hidden relative">
                    <div className="relative h-80 w-full group overflow-hidden">
                        {category.imageUrl ? (
                            <Image 
                                src={category.imageUrl} 
                                alt={category.category} 
                                fill 
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-muted flex items-center justify-center p-12">
                                <Image src="/images/Img/transparent_logo.png" alt="Logo" width={180} height={180} className="opacity-10" />
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-60" />
                        <div className="absolute bottom-10 left-10">
                             <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-2xl">
                                 <Sparkles className="size-6 text-white" />
                             </div>
                        </div>
                    </div>

                    <CardContent className="p-8 md:p-14 space-y-12">
                        <section className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                                    <Info className="text-primary size-5" />
                                </div>
                                <h2 className="text-xl font-black text-foreground uppercase tracking-tight">
                                    {strings.DESCRIPTION}
                                </h2>
                            </div>
                            <div className="bg-muted/30 p-8 rounded-[2.5rem] border border-border/50 relative">
                                <span className="absolute -top-4 -left-2 text-6xl text-primary/10 font-serif leading-none">“</span>
                                <p className="text-muted-foreground font-medium leading-relaxed italic text-lg">{category.description}</p>
                            </div>
                        </section>

                        <section className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="size-10 bg-destructive/10 rounded-2xl flex items-center justify-center">
                                    <ShieldCheck className="text-destructive size-5" />
                                </div>
                                <h2 className="text-xl font-black text-foreground uppercase tracking-tight">
                                    {strings.RULES_TO_FOLOW}
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {rules.map((rule, index) => (
                                    <motion.div 
                                        key={index}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="group flex flex-col gap-4 p-8 bg-card rounded-[2.5rem] border-2 border-border/50 hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 transition-all relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                             <Ruler className="size-16 text-primary" />
                                        </div>
                                        <div className="size-10 flex items-center justify-center bg-primary text-primary-foreground rounded-xl text-xs font-black shadow-lg shadow-primary/20 shrink-0">
                                            {index + 1}
                                        </div>
                                        <p className="font-bold text-foreground/80 leading-relaxed uppercase tracking-tight text-sm">{rule}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </section>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Premium Floating Action Button */}
            <motion.div 
                className="fixed bottom-10 right-10 z-50 pointer-events-none"
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            >
                <button 
                    onClick={() => router.push(`/user/complaint-box/${id}/add`)}
                    className="pointer-events-auto group size-24 bg-primary text-primary-foreground rounded-[2.2rem] shadow-2xl shadow-primary/40 flex flex-col items-center justify-center hover:bg-primary/90 transition-all active:scale-95 relative overflow-hidden ring-4 ring-background"
                >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Plus size={40} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-500" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em] mt-1 opacity-60">Report Now</span>
                </button>
            </motion.div>
        </div>
    );
}
