import React from 'react';
import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import NLNavbar from '@/components/NLNavbar';
import NLFooter from '@/components/NLFooter';

export function NLLayout() {
    const location = useLocation();
    return (
        <div className="min-h-screen flex flex-col bg-black">
            <NLNavbar />
            <main className="flex-1 relative">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                >
                    <Outlet />
                </motion.div>
            </main>
            <NLFooter />
        </div>
    );
}

export default NLLayout;
