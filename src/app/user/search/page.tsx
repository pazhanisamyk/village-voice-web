'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, X, ArrowRight, History, Box, FileText } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllComplaintBox, getUserComplaints } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function SearchPage() {
    const strings = useTranslation();
    const [searchValue, setSearchValue] = useState('');
    const [categories, setCategories] = useState<any[]>([]);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [boxes, userComplaints] = await Promise.all([
                    getAllComplaintBox(),
                    getUserComplaints()
                ]);
                
                const uniqueCats = Array.from(new Set(boxes.map((b: any) => b.category)))
                    .map((cat, i) => ({ id: i, title: cat }));
                
                setCategories(uniqueCats);
                setComplaints(userComplaints);
            } catch (error) {
                toast.error('Failed to load search data');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredCategories = searchValue
        ? categories.filter(c => c.title.toLowerCase().includes(searchValue.toLowerCase()))
        : categories;

    const filteredComplaints = searchValue
        ? complaints.filter(c => 
            c.title.toLowerCase().includes(searchValue.toLowerCase()) || 
            c.category.toLowerCase().includes(searchValue.toLowerCase())
        )
        : complaints;

    return (
        <div className="space-y-10">
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                        <SearchIcon className="text-gray-400 group-focus-within:text-red-500 transition-colors" size={24} />
                    </div>
                    <input 
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        placeholder={strings.SEARCH_COMPLAINTS}
                        className="w-full bg-white border border-gray-100 rounded-[2.5rem] py-6 pl-16 pr-16 shadow-xl focus:outline-none focus:ring-4 focus:ring-red-50/50 transition-all text-lg font-bold text-gray-800"
                    />
                    {searchValue && (
                        <button 
                            onClick={() => setSearchValue('')}
                            className="absolute inset-y-0 right-0 pr-6 flex items-center text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <X size={24} />
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Categories / History */}
                <div className="lg:col-span-1 space-y-6">
                    <h3 className="flex items-center gap-3 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        <Box size={14} className="text-red-500" />
                        {strings.COMPLAINT_BOX}
                    </h3>
                    <div className="bg-white rounded-[3rem] shadow-xl border border-gray-50 overflow-hidden">
                        {filteredCategories.length === 0 ? (
                            <div className="p-8 text-center text-gray-300 font-bold italic text-sm">{strings.NO_CATEGORY_FOUND}</div>
                        ) : (
                            filteredCategories.map((cat, i) => (
                                <button 
                                    key={i}
                                    onClick={() => setSearchValue(cat.title)}
                                    className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-all text-left border-b border-gray-50 last:border-0 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <History size={18} className="text-gray-300 group-hover:text-red-500" />
                                        <span className="font-bold text-gray-700">{cat.title}</span>
                                    </div>
                                    <ArrowRight size={16} className="text-gray-200 group-hover:text-red-500 group-hover:translate-x-1 transition-all" />
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Complaints List */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="flex items-center gap-3 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">
                        <FileText size={14} className="text-blue-500" />
                        {strings.YOUR} {strings.COMPLAINTS}
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                        <AnimatePresence mode="popLayout">
                            {filteredComplaints.length === 0 ? (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="p-20 text-center bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-100 text-gray-300 font-black italic text-lg"
                                >
                                    {strings.NO_COMPLAINTS_FOUND}
                                </motion.div>
                            ) : (
                                filteredComplaints.map((item, index) => (
                                    <Link key={item._id} href={`/user/complaint/${item._id}`}>
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="bg-white p-5 rounded-[2.5rem] shadow-md border border-gray-50 hover:shadow-2xl transition-all flex items-center justify-between group cursor-pointer"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="relative size-16 rounded-2xl overflow-hidden bg-gray-50 p-2">
                                                    {item.imageUrl ? (
                                                        <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                                            <Image src="/images/Img/transparent_logo.png" alt="Logo" width={40} height={40} />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-gray-800 line-clamp-1 group-hover:text-[#1E88E5] transition-colors">{item.title}</h4>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-[10px] font-black text-red-400 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded-lg">{item.category}</span>
                                                        <span className="text-[10px] font-bold text-gray-400">#{item.complaintId || item._id.slice(-6).toUpperCase()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="bg-gray-50 p-3 rounded-xl group-hover:bg-[#1E88E5] group-hover:text-white transition-all text-gray-400">
                                                <ArrowRight size={18} />
                                            </div>
                                        </motion.div>
                                    </Link>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
            
            {isLoading && (
                <div className="fixed inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-50 pointer-events-none">
                    <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin shadow-xl" />
                </div>
            )}
        </div>
    );
}
