import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="flex min-h-svh items-center justify-center bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-blue-400/20 dark:via-purple-400/20 dark:to-pink-400/20 p-6 md:p-10">
            <div className="w-full max-w-md">
                {/* Glass Card */}
                <div className="flex flex-col gap-8 rounded-3xl border border-gray-200 dark:border-white/20 bg-white dark:bg-white/10 p-8 shadow-2xl shadow-purple-500/10 backdrop-blur-2xl">
                    {/* Header */}
                    <div className="flex flex-col items-center gap-5">
                        <Link href={home()} className="group">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 dark:border-white/30 bg-gray-100 dark:bg-white/20 backdrop-blur-sm transition-all group-hover:bg-gray-200 dark:group-hover:bg-white/30">
                                <AppLogoIcon className="size-6 fill-current text-gray-700 dark:text-white" />
                            </div>
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {title}
                            </h1>
                            <p className="text-sm text-gray-600 dark:text-white/80">
                                {description}
                            </p>
                        </div>
                    </div>

                    {/* Content */}
                    {children}
                </div>
            </div>
        </div>
    );
}
