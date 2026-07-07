'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllSchemes } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function UserSchemesPage() {
    const strings = useTranslation();
    const [schemes, setSchemes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSchemesData = async () => {
        try {
            const res = await getAllSchemes();
            setSchemes(res);
        } catch (error) {
            toast.error('Failed to load government schemes');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSchemesData();
    }, []);

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative group">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-[#1E88E5] rounded-full hidden md:block" />
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <div className="p-3 bg-[#1E88E5]/10 rounded-2xl">
                            <Landmark className="text-[#1E88E5] size-8" strokeWidth={2.5} />
                        </div>
                        {strings.SCHEMES || 'Government Schemes'}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Official welfare schemes, benefits, and support for you
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                            setIsLoading(true);
                            fetchSchemesData();
                        }}
                        disabled={isLoading}
                        className="rounded-xl h-12 w-12 border-2 text-muted-foreground hover:text-foreground shrink-0 shadow-sm"
                    >
                        <RefreshCw className={cn("size-5", isLoading && "animate-spin")} />
                    </Button>

                    <Badge variant="outline" className="h-12 px-6 rounded-2xl border-2 font-black uppercase tracking-widest text-[9px] bg-card shadow-sm border-[#1E88E5]/20 text-[#1E88E5]">
                        {schemes.length} ACTIVE SCHEMES
                    </Badge>
                </div>
            </header>

            {/* Schemes Grid */}
            <div className="relative">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                            <div className="h-10 w-10 border-4 border-blue-200 border-t-[#1E88E5] rounded-full animate-spin" />
                            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] animate-pulse">Syncing schemes...</p>
                        </div>
                    ) : schemes.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-32 bg-card rounded-[4rem] border-2 border-dashed border-border flex flex-col items-center justify-center space-y-6 shadow-2xl shadow-primary/5"
                        >
                            <div className="size-24 bg-muted rounded-[2rem] flex items-center justify-center text-muted-foreground/20 rotate-12 mb-2 shadow-inner">
                                <Landmark size={64} strokeWidth={1} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter italic">Silence in the archives</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No government schemes have been listed yet.</p>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {schemes.map((item, index) => (
                                <a 
                                    key={item._id}
                                    href={item.schemeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block"
                                >
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ y: -8 }}
                                        className="h-full"
                                    >
                                        <Card className="bg-card rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 border-none transition-all duration-300 overflow-hidden h-full group-hover:ring-1 group-hover:ring-[#1E88E5]/20">
                                            <CardContent className="p-8 space-y-6 flex flex-col h-full">
                                                {/* Scheme Image Banner */}
                                                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-muted p-1 group-hover:scale-[1.02] transition-transform duration-500 shadow-inner">
                                                    {item.imageUrl ? (
                                                        <Image src={item.imageUrl} alt={item.schemeName} fill className="object-cover rounded-2xl p-1" />
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                                            <Landmark size={50} className="text-muted-foreground" />
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Scheme details */}
                                                <div className="space-y-3 flex-1">
                                                    <h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-none line-clamp-2 group-hover:text-[#1E88E5] transition-colors flex items-center gap-2">
                                                        {item.schemeName}
                                                    </h3>
                                                    <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-4">
                                                        {item.schemeDesc}
                                                    </p>
                                                </div>

                                                {/* Actions footer */}
                                                <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-4">
                                                    <span className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground group-hover:text-[#1E88E5] uppercase tracking-widest transition-colors">
                                                        <ExternalLink size={12} />
                                                        Apply & Learn More
                                                    </span>

                                                    <div className="size-10 bg-muted rounded-2xl group-hover:bg-[#1E88E5] group-hover:text-white transition-all flex items-center justify-center text-muted-foreground shrink-0 shadow-sm">
                                                         <Sparkles size={16} />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                </a>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </Container>
    );
}
