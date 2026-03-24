'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, ShieldAlert, Info, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'info' | 'warning';
}

export default function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'info'
}: ConfirmationModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 overflow-hidden">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-md"
                    />
                    
                    <motion.div 
                        initial={{ scale: 0.95, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 30 }}
                        className="relative w-full max-w-md bg-card p-10 rounded-[3.5rem] shadow-2xl border border-border overflow-hidden z-[101]"
                    >
                        {/* Decorative Background */}
                        <div className={cn(
                            "absolute -top-24 -right-24 size-48 blur-3xl opacity-20 rounded-full",
                            type === 'danger' ? 'bg-destructive' : 'bg-primary'
                        )} />

                        {/* Header Icon */}
                        <div className="flex justify-center mb-8 relative">
                            <div className={cn(
                                "p-6 rounded-[2rem] shadow-xl",
                                type === 'danger' ? 'bg-destructive/10 text-destructive' : 
                                type === 'warning' ? 'bg-orange-500/10 text-orange-500' : 'bg-primary/10 text-primary'
                            )}>
                                {type === 'danger' ? <ShieldAlert size={40} strokeWidth={2.5} /> : 
                                 type === 'warning' ? <AlertTriangle size={40} strokeWidth={2.5} /> : 
                                 <Info size={40} strokeWidth={2.5} />}
                            </div>
                        </div>
 
                        <div className="text-center space-y-3 mb-10">
                            <h3 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-tight">{title}</h3>
                            <p className="text-muted-foreground font-bold leading-relaxed px-4">{message}</p>
                        </div>

                        <div className="flex flex-col gap-3 relative z-10">
                            <Button 
                                variant={type === 'danger' ? 'destructive' : 'primary'}
                                size="lg"
                                onClick={() => {
                                    onConfirm();
                                    onClose();
                                }}
                                className="h-16 rounded-[1.5rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
                            >
                                {confirmText}
                            </Button>
                            <Button 
                                variant="ghost"
                                size="lg"
                                onClick={onClose}
                                className="h-16 rounded-[1.5rem] font-black uppercase tracking-widest text-xs text-muted-foreground hover:bg-muted/50"
                            >
                                {cancelText}
                            </Button>
                        </div>

                        <button 
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground transition-colors group"
                        >
                            <X size={24} className="group-hover:rotate-90 transition-transform" />
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
