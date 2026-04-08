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

export function NavMain({ items = [] }: { items: MainNavItem[] }) {
    const page = usePage();
    const currentPath = page.url.split('?')[0];

    const initialOpen = items.findIndex((it) =>
        it.subItems?.some((s) => s.href === page.url),
    );

    const [openIndex, setOpenIndex] = useState<number | null>(
        initialOpen === -1 ? null : initialOpen,
    );

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item, i) => {
                    const hasSub = !!item.subItems && item.subItems.length > 0;
                    const isActive = currentPath === item.href;
                    const groupActive =
                        hasSub &&
                        item.subItems?.some((s) => s.href === currentPath);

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
                                {/* ✅ Kalau ada subItems → pakai CollapsibleTrigger */}
                                {hasSub ? (
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            tooltip={item.title}
                                            isActive={groupActive}
                                            className="relative px-3 py-3 data-[active=true]:bg-[var(--blueprimary)]/10 data-[active=true]:text-[var(--blueprimary)] [&>svg]:text-[var(--blueprimary)]"
                                        >
                                            {groupActive && (
                                                <div className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-r bg-[var(--blueprimary)]" />
                                            )}
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                            <ChevronRight
                                                className={`ml-auto transition-transform duration-200 ${
                                                    openIndex === i
                                                        ? 'rotate-90'
                                                        : ''
                                                }`}
                                            />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                ) : item.href ? (
                                    // ✅ Kalau tidak punya subItems tapi ada href → bisa diklik
                                    <SidebarMenuButton
                                        asChild
                                        tooltip={item.title}
                                        isActive={isActive}
                                        className="relative px-3 py-3 data-[active=true]:bg-[var(--blueprimary)]/10 data-[active=true]:text-[var(--blueprimary)] [&>svg]:text-[var(--blueprimary)]"
                                    >
                                        {item.href === '/logout' ? (
                                            <Link
                                                href={logoutRoute.url()}
                                                method="post"
                                                as="button"
                                                onClick={(e) => {
                                                    const confirmed =
                                                        window.confirm(
                                                            'Apakah Anda yakin ingin logout?',
                                                        );
                                                    if (!confirmed) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            >
                                                {isActive && (
                                                    <div className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-r bg-[var(--blueprimary)]" />
                                                )}
                                                {item.icon && <item.icon />}
                                                <span>{item.title}</span>
                                            </Link>
                                        ) : (
                                            <Link href={item.href} prefetch>
                                                {isActive && (
                                                    <div className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-r bg-[var(--blueprimary)]" />
                                                )}
                                                {item.icon && <item.icon />}
                                                <span>{item.title}</span>
                                            </Link>
                                        )}
                                    </SidebarMenuButton>
                                ) : (
                                    // ❌ Tidak punya href & subItems → non-clickable
                                    <SidebarMenuButton
                                        disabled
                                        tooltip={item.title}
                                        className="cursor-not-allowed opacity-60"
                                    >
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                    </SidebarMenuButton>
                                )}

                                {/* ✅ Submenu tampil jika ada */}
                                <CollapsibleContent asChild>
                                    <AnimatePresence initial={false}>
                                        {openIndex === i && (
                                            <motion.div
                                                initial={{
                                                    opacity: 0,
                                                    height: 0,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    height: 'auto',
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    height: 0,
                                                }}
                                                transition={{
                                                    duration: 0.2,
                                                    ease: 'easeInOut',
                                                }}
                                                style={{ overflow: 'hidden' }}
                                            >
                                                <SidebarMenuSub>
                                                    {item.subItems?.map(
                                                        (sub, j) => (
                                                            <motion.div
                                                                key={sub.title}
                                                                initial={{
                                                                    x: -8,
                                                                    opacity: 0,
                                                                }}
                                                                animate={{
                                                                    x: 0,
                                                                    opacity: 1,
                                                                }}
                                                                exit={{
                                                                    x: -8,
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
                                                                            currentPath ===
                                                                            sub.href
                                                                        }
                                                                        className="relative px-3 py-3 data-[active=true]:bg-[var(--blueprimary)]/10 data-[active=true]:text-[var(--blueprimary)] [&>svg]:text-[var(--blueprimary)]"
                                                                    >
                                                                        <Link
                                                                            href={
                                                                                sub.href
                                                                            }
                                                                            prefetch
                                                                        >
                                                                            {currentPath ===
                                                                                sub.href && (
                                                                                <div className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-r bg-[var(--blueprimary)]" />
                                                                            )}
                                                                            {sub.icon && (
                                                                                <sub.icon />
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
                                                        ),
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
