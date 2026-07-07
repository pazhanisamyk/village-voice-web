'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, Plus, Edit, Trash2, ExternalLink, Inbox, RefreshCw } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllSchemes, deleteScheme } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { cn } from '@/lib/utils';

export default function AdminSchemesPage() {
    const strings = useTranslation();
    const router = useRouter();
    const [schemes, setSchemes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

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

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteScheme(deleteId);
            toast.success('Scheme deleted successfully');
            setSchemes(schemes.filter(s => s._id !== deleteId));
        } catch (error) {
            toast.error('Failed to delete scheme');
        } finally {
            setShowDeleteModal(false);
            setDeleteId(null);
        }
    };

    return (
        <Container size="xl" className="py-12 space-y-12 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative group">
                <div className="absolute -left-12 top-0 bottom-0 w-1 bg-red-500 rounded-full hidden md:block" />
                <div className="space-y-1">
                    <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
                        <div className="p-3 bg-red-500/10 rounded-2xl">
                            <Landmark className="text-red-500 size-8" strokeWidth={2.5} />
                        </div>
                        {strings.SCHEMES || 'Government Schemes'}
                    </h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px] ml-1">
                        Manage official benefits, subsidies and welfare schemes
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

                    <Link href="/admin/schemes/create">
                        <Button 
                            size="lg"
                            className="rounded-2xl px-6 h-14 bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-red-500/20 group hover:translate-y-[-2px] transition-all"
                        >
                            <Plus size={18} className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
                            {strings.ADD_NEW_SCHEME || 'Add New Scheme'}
                        </Button>
                    </Link>
                </div>
            </header>

            {/* Schemes Grid */}
            <div className="relative">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                            <div className="h-10 w-10 border-4 border-red-200 border-t-red-500 rounded-full animate-spin" />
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
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter italic">Folder is empty</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No government schemes have been added yet.</p>
                            </div>
                            <Link href="/admin/schemes/create">
                                <Button size="lg" className="rounded-2xl px-10 uppercase tracking-widest font-black text-xs shadow-xl shadow-red-500/20 bg-red-500 hover:bg-red-600 text-white">
                                    Create first scheme
                                </Button>
                            </Link>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {schemes.map((item, index) => (
                                <motion.div 
                                    key={item._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -8 }}
                                    className="group"
                                >
                                    <Card className="bg-card rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-red-500/5 border-none transition-all duration-300 overflow-hidden h-full group-hover:ring-1 group-hover:ring-red-500/20">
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
                                                <h3 className="text-xl font-black text-foreground tracking-tight uppercase leading-none line-clamp-2 group-hover:text-red-500 transition-colors">
                                                    {item.schemeName}
                                                </h3>
                                                <p className="text-muted-foreground text-sm font-medium leading-relaxed line-clamp-4">
                                                    {item.schemeDesc}
                                                </p>
                                            </div>

                                            {/* Actions footer */}
                                            <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-4">
                                                <a 
                                                    href={item.schemeUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground hover:text-red-500 uppercase tracking-widest transition-colors"
                                                >
                                                    <ExternalLink size={12} />
                                                    Visit Scheme Link
                                                </a>

                                                <div className="flex items-center gap-2">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => router.push(`/admin/schemes/create?id=${item._id}`)}
                                                        className="h-10 w-10 rounded-xl bg-muted/50 border border-border/50 text-muted-foreground hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all shrink-0"
                                                    >
                                                        <Edit size={16} />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon"
                                                        onClick={() => {
                                                            setDeleteId(item._id);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        className="h-10 w-10 rounded-xl bg-muted/50 border border-border/50 text-muted-foreground hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all shrink-0"
                                                    >
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </div>

            <ConfirmationModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteId(null);
                }}
                onConfirm={handleDelete}
                title={strings.REMOVE_SCHEME || 'Remove Scheme'}
                message={strings.DELETE_SCHEME_MSG || 'Are you sure you want to delete this government scheme?'}
                confirmText={strings.REMOVE_SCHEME || 'Remove Scheme'}
                cancelText={strings.CANCEL || 'Cancel'}
                type="danger"
            />
        </Container>
    );
}
