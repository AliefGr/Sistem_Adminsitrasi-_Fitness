'use client';

import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { logout as logoutRoute } from '@/routes';
import { type MainNavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from './ui/collapsible';

// ──────────────────────────────────────────────────────────────
// Kelas untuk state aktif — warna orange
// ──────────────────────────────────────────────────────────────
const ACTIVE_CLASS = [
    'relative',
    'px-3 py-3', // lebih tinggi
    'rounded-lg',
    // Border style — like dashboard.html
    'border-l-4 border-transparent',
    'data-[active=true]:border-orange-500',
    // Active state — orange
    'data-[active=true]:bg-orange-500/10',
    'data-[active=true]:text-orange-600',
    'data-[active=true]:font-semibold',
    'dark:data-[active=true]:bg-orange-500/20',
    'dark:data-[active=true]:text-orange-400',
    // Hover state
    'hover:bg-muted/60',
    // Transisi halus
    'transition-all duration-150',
].join(' ');

export function NavMain({ items = [] }: { items: MainNavItem[] }) {
    const page = usePage();
    const currentPath = page.url.split('?')[0];

    // Buka grup yang sub-item nya aktif secara otomatis
    const initialOpen = items.findIndex((it) =>
        it.subItems?.some((s) => currentPath.startsWith(s.href ?? '')),
    );

    const [openIndex, setOpenIndex] = useState<number | null>(
        initialOpen === -1 ? null : initialOpen,
    );

    // Cek apakah path saat ini cocok (exact atau prefix untuk grup)
    const isExact = (href?: string) => {
        if (!href) return false;
        // If href is /settings, treat /settings/* as active too
        if (href === '/settings') {
            return currentPath === href || currentPath.startsWith('/settings/');
        }
        // If href is /dashboard, treat /dashboard OR /member/dashboard as active too
        if (href === '/dashboard') {
            return currentPath === href || currentPath === '/member/dashboard';
        }
        return currentPath === href;
    };
    const isPrefix = (href?: string) =>
        !!href && currentPath.startsWith(href) && href !== '/';
    const isSubActive = (item: MainNavItem) =>
        !!item.subItems?.some((s) => isExact(s.href));

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel className="text-xs font-semibold tracking-wider text-muted-foreground/70 uppercase">
                Menu
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
                {items.map((item, i) => {
                    const hasSub = !!item.subItems && item.subItems.length > 0;
                    const itemActive = isExact(item.href);
                    const groupActive = hasSub && isSubActive(item);

                    return (
                        <Collapsible
                            key={item.title}
                            open={openIndex === i}
                            onOpenChange={(isOpen) =>
                                setOpenIndex(isOpen ? i : null)
                            }
                            className="group/collapsible"
                        >
                            <SidebarMenuItem>
                                {/* ── Item dengan sub-menu ──────────────────── */}
                                {hasSub ? (
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            tooltip={item.title}
                                            isActive={groupActive}
                                            className={ACTIVE_CLASS}
                                        >
                                            {item.icon && (
                                                <item.icon
                                                    className={`h-4 w-4 shrink-0 ${groupActive ? 'text-orange-500' : 'text-muted-foreground'}`}
                                                />
                                            )}
                                            <span className="flex-1 truncate">
                                                {item.title}
                                            </span>
                                            <ChevronRight
                                                className={`ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                                                    openIndex === i
                                                        ? 'rotate-90'
                                                        : ''
                                                }`}
                                            />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                ) : item.href ? (
                                    /* ── Item biasa dengan href ──────────────── */
                                    <SidebarMenuButton
                                        asChild
                                        tooltip={item.title}
                                        isActive={itemActive}
                                        className={ACTIVE_CLASS}
                                    >
                                        {item.href === '/logout' ? (
                                            <Link
                                                href={logoutRoute.url()}
                                                method="post"
                                                as="button"
                                                onClick={(e) => {
                                                    if (
                                                        !window.confirm(
                                                            'Yakin ingin logout?',
                                                        )
                                                    ) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            >
                                                {item.icon && (
                                                    <item.icon
                                                        className={`h-4 w-4 shrink-0 ${itemActive ? 'text-primary' : 'text-muted-foreground'}`}
                                                    />
                                                )}
                                                <span className="flex-1 truncate">
                                                    {item.title}
                                                </span>
                                            </Link>
                                        ) : (
                                            <Link href={item.href} prefetch>
                                                {item.icon && (
                                                    <item.icon
                                                        className={`h-4 w-4 shrink-0 ${itemActive ? 'text-orange-500' : 'text-muted-foreground'}`}
                                                    />
                                                )}
                                                <span className="flex-1 truncate">
                                                    {item.title}
                                                </span>
                                            </Link>
                                        )}
                                    </SidebarMenuButton>
                                ) : (
                                    /* ── Item tanpa href & tanpa sub ─────────── */
                                    <SidebarMenuButton
                                        disabled
                                        tooltip={item.title}
                                        className="cursor-not-allowed opacity-50"
                                    >
                                        {item.icon && (
                                            <item.icon className="h-4 w-4 shrink-0" />
                                        )}
                                        <span className="flex-1 truncate">
                                            {item.title}
                                        </span>
                                    </SidebarMenuButton>
                                )}

                                {/* ── Sub-menu animasi ──────────────────────── */}
                                <CollapsibleContent asChild>
                                    <AnimatePresence initial={false}>
                                        {openIndex === i && (
                                            <motion.div
                                                key="submenu"
                                                initial={{
                                                    opacity: 0,
                                                    height: 0,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    height: 'auto',
                                                }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{
                                                    duration: 0.18,
                                                    ease: 'easeInOut',
                                                }}
                                                style={{ overflow: 'hidden' }}
                                            >
                                                <SidebarMenuSub className="ml-3 gap-0.5 border-l border-orange-500/30 pl-3">
                                                    {item.subItems?.map(
                                                        (sub, j) => {
                                                            const subActive =
                                                                isExact(
                                                                    sub.href,
                                                                );
                                                            return (
                                                                <motion.div
                                                                    key={
                                                                        sub.title
                                                                    }
                                                                    initial={{
                                                                        x: -6,
                                                                        opacity: 0,
                                                                    }}
                                                                    animate={{
                                                                        x: 0,
                                                                        opacity: 1,
                                                                    }}
                                                                    exit={{
                                                                        x: -6,
                                                                        opacity: 0,
                                                                    }}
                                                                    transition={{
                                                                        delay:
                                                                            j *
                                                                            0.04,
                                                                    }}
                                                                >
                                                                    <SidebarMenuSubItem>
                                                                        <SidebarMenuButton
                                                                            asChild
                                                                            isActive={
                                                                                subActive
                                                                            }
                                                                            className={[
                                                                                'relative rounded-lg px-2.5 py-2.5 text-sm',
                                                                                'border-l-4 border-transparent',
                                                                                'data-[active=true]:border-orange-500',
                                                                                'data-[active=true]:bg-orange-500/10',
                                                                                'data-[active=true]:text-orange-600',
                                                                                'data-[active=true]:font-semibold',
                                                                                'dark:data-[active=true]:bg-orange-500/20',
                                                                                'dark:data-[active=true]:text-orange-400',
                                                                                'hover:bg-muted/60',
                                                                                'transition-all duration-150',
                                                                            ].join(
                                                                                ' ',
                                                                            )}
                                                                        >
                                                                            <Link
                                                                                href={
                                                                                    sub.href ??
                                                                                    '#'
                                                                                }
                                                                                prefetch
                                                                            >
                                                                                {sub.icon && (
                                                                                    <sub.icon
                                                                                        className={`h-3.5 w-3.5 shrink-0 ${subActive ? 'text-orange-500' : 'text-muted-foreground'}`}
                                                                                    />
                                                                                )}
                                                                                <span>
                                                                                    {
                                                                                        sub.title
                                                                                    }
                                                                                </span>
                                                                            </Link>
                                                                        </SidebarMenuButton>
                                                                    </SidebarMenuSubItem>
                                                                </motion.div>
                                                            );
                                                        },
                                                    )}
                                                </SidebarMenuSub>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
