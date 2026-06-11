import React from 'react';
import { cn } from '@/lib/utils';

interface WrapperProps {
    className?: string;
    children: React.ReactNode;
}

const Wrapper: React.FC<WrapperProps> = ({ className, children }) => {
    return (
        <div className={cn('w-full mx-auto max-w-7xl px-4 md:px-8 lg:px-12 xl:px-16', className)}>
            {children}
        </div>
    );
};

export default Wrapper;
