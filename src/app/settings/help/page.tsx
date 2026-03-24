'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getHelp, getPolicies } from '@/lib/api';
import { toast } from 'sonner';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function HelpPage() {
    const strings = useTranslation();
    const router = useRouter();
    const [helpData, setHelpData] = useState<any[]>([]);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHelp = async () => {
            try {
                const res = await getHelp();
                setHelpData(res?.helpTopics || []);
            } catch (error) {
                toast.error('Failed to load help topics');
            } finally {
                setIsLoading(false);
            }
        };
        fetchHelp();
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
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.HELP}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Support & Knowledge Base</p>
                </div>
            </header>

            <div className="space-y-6">
                {isLoading ? (
                    <div className="animate-pulse space-y-6">
                        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted/40 rounded-[2.5rem]" />)}
                    </div>
                ) : helpData.length === 0 ? (
                    <div className="p-24 text-center bg-muted/20 rounded-[4rem] border-2 border-dashed border-border text-muted-foreground/30 font-black italic">
                        {strings.NO_DATA_FOUND}
                    </div>
                ) : (
                    helpData.map((item, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="bg-card rounded-[2.5rem] shadow-xl border border-border overflow-hidden hover:shadow-2xl transition-all group"
                        >
                            <button 
                                onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                                className="w-full p-8 flex items-center justify-between hover:bg-muted/30 transition-colors text-left"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="size-14 bg-primary/5 text-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                                         <MessageSquare size={24} />
                                    </div>
                                    <span className="font-black text-foreground text-xl tracking-tight">{item.title}</span>
                                </div>
                                {expandedIndex === i ? <ChevronUp size={24} className="text-primary" /> : <ChevronDown size={24} className="text-muted-foreground/30" />}
                            </button>
                            <AnimatePresence>
                                {expandedIndex === i && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="border-t border-border overflow-hidden bg-muted/10 font-bold"
                                    >
                                        <div className="p-10 text-muted-foreground font-medium leading-relaxed bg-muted/20">
                                            {item.description}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))
                )}
            </div>
            
            <div className="bg-primary rounded-[4rem] p-14 text-primary-foreground shadow-2xl shadow-primary/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                    <HelpCircle size={240} />
                </div>
                <div className="relative z-10 flex flex-col items-center text-center gap-6">
                    <div className="size-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center shadow-2xl">
                         <HelpCircle size={40} className="text-white" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-3xl font-black uppercase tracking-widest">{strings.STILL_NEED_HELP}?</h3>
                        <p className="font-bold opacity-80 text-lg max-w-lg mx-auto">{strings.CONTACT_SUPPORT_MESSAGE || 'Our team is here to support the village voice.'}</p>
                    </div>
                    <Button 
                        size="lg"
                        className="mt-4 px-12 h-16 bg-white text-primary rounded-2xl font-black uppercase tracking-widest hover:bg-white/90 shadow-2xl transition-all"
                    >
                        {strings.CONTACT_US}
                    </Button>
                </div>
            </div>
        </Container>
    );
}
