'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Shield, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getPolicies } from '@/lib/api';
import { toast } from 'sonner';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export default function PoliciesPage() {
    const strings = useTranslation();
    const router = useRouter();
    const [policiesData, setPoliciesData] = useState<any[]>([]);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                const res = await getPolicies();
                setPoliciesData(Object.values(res?.policies || {}));
            } catch (error) {
                toast.error('Failed to load portal policies');
            } finally {
                setIsLoading(false);
            }
        };
        fetchPolicies();
    }, []);

    return (
        <Container size="xl" className="py-12 space-y-12 pb-24">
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
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.POLICIES}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Legal & Community Standards</p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-primary/5 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <div className="bg-primary rounded-[4rem] p-12 text-primary-foreground shadow-2xl shadow-primary/20 flex flex-col md:flex-row items-center text-center md:text-left gap-10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                        <Shield size={200} />
                    </div>
                    <div className="relative z-10 size-24 bg-white/20 backdrop-blur-md rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shrink-0">
                         <Shield size={48} />
                    </div>
                    <div className="relative z-10 space-y-2">
                        <h2 className="text-3xl font-black uppercase tracking-widest">{strings.LEGAL_FRAMEWORK || "Legal Framework"}</h2>
                        <p className="font-bold opacity-80 leading-relaxed max-w-xl text-lg">{strings.POLICIES_MESSAGE || 'Ensuring a safe and transparent voice for every villager. Read our community standards.'}</p>
                    </div>
                </div>
            </motion.div>

            <div className="space-y-6">
                {isLoading ? (
                    <div className="animate-pulse space-y-6">
                        {[1, 2, 3].map(i => <div key={i} className="h-28 bg-muted/40 rounded-[3rem]" />)}
                    </div>
                ) : policiesData.length === 0 ? (
                    <div className="p-24 text-center bg-muted/20 rounded-[4rem] border-2 border-dashed border-border text-muted-foreground/30 font-black italic">
                        {strings.NO_POLICIES_FOUND || 'No policies established yet.'}
                    </div>
                ) : (
                    policiesData.map((item, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-card rounded-[3rem] shadow-xl border border-border overflow-hidden hover:shadow-2xl transition-all group"
                        >
                            <button 
                                onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                                className="w-full p-10 flex items-center justify-between group hover:bg-muted/30 transition-colors"
                            >
                                <div className="flex items-center gap-8">
                                    <div className="size-16 bg-primary/5 text-primary rounded-[1.75rem] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                                         <FileText size={32} />
                                    </div>
                                    <span className="font-black text-foreground text-2xl tracking-tight leading-tight">{item.title}</span>
                                </div>
                                {expandedIndex === i ? <ChevronUp size={32} className="text-primary" /> : <ChevronDown size={32} className="text-muted-foreground/30" />}
                            </button>
                            <AnimatePresence>
                                {expandedIndex === i && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="border-t border-border bg-muted/10"
                                    >
                                        <div className="p-12 space-y-6">
                                            {item.content && Array.isArray(item.content) ? (
                                                item.content.map((point: string, pi: number) => (
                                                    <p key={pi} className="text-muted-foreground font-medium text-lg leading-relaxed flex gap-4">
                                                        <span className="text-primary font-black mt-1">•</span>
                                                        {point}
                                                    </p>
                                                ))
                                            ) : (
                                                <p className="text-muted-foreground font-medium text-lg leading-relaxed">{item.description}</p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))
                )}
            </div>
            
            <div className="p-14 text-center">
                <div className="inline-flex items-center gap-3 px-6 py-2 bg-muted/50 rounded-full border border-border">
                    <div className="size-2 rounded-full bg-primary animate-pulse" />
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{strings.LAST_UPDATED || "Last Updated"}: {new Date().toLocaleDateString()}</p>
                </div>
            </div>
        </Container>
    );
}
