import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/useAuth';
import { dashboard } from '@/routes';
import { type MainNavItem, type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    Brain,
    CalendarDays,
    CreditCard,
    Dumbbell,
    LayoutGrid,
    Receipt,
    Scan,
    Settings,
    Shield,
    ShieldCheck,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const getNavItems = (
    hasRole: (r: string | string[]) => boolean,
    hasPermission: (p: string | string[]) => boolean,
): NavItem[] => {
    const baseItems: MainNavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    const staffItems: MainNavItem[] = [
        {
            title: 'Kasir',
            icon: CreditCard,
            permissions: ['access kasir'],
            href: '/kasir',
        },
        {
            title: 'Data Member',
            href: '/members',
            icon: Users,
            permissions: ['view members'],
        },
        {
            title: 'Riwayat Pembayaran',
            href: '/admin/payments',
            icon: Receipt,
            permissions: ['view payments'],
        },
    ];

    const adminItems: NavItem[] = [
        {
            title: 'Laporan',
            href: '/reports',
            icon: BarChart3,
            permissions: ['view reports'],
            subItems: [
                {
                    title: 'Pendapatan',
                    href: '/reports/revenue',
                    icon: Receipt,
                    permissions: ['view reports'],
                },
            ],
        },
        {
            title: 'Data Master',
            href: '/membership-plans',
            icon: Dumbbell,
            permissions: ['view membership_plans'],
            subItems: [
                {
                    title: 'Paket Membership',
                    href: '/membership-plans',
                    icon: Dumbbell,
                    permissions: ['view membership_plans'],
                },
            ],
        },
        {
            title: 'Manajemen User',
            href: '/users',
            icon: Shield,
            permissions: ['view users'],
        },
        {
            title: 'Manajemen Akses',
            href: '/permissions',
            icon: ShieldCheck,
            roles: ['super-admin'],
        },
        // {
        //     title: 'Log Aktivitas',
        //     href: '/activity-logs',
        //     icon: Activity,
        //     permissions: ['view logs'],
        // },
        {
            title: 'Pengaturan',
            href: '/settings',
            icon: Settings,
            roles: ['admin', 'super-admin'],
        },
        // {
        //     title: 'Jadwal Latihan',
        //     href: '/admin/workout',
        //     icon: CalendarDays,
        //     roles: ['admin', 'super-admin'],
        // },
        // {
        //     title: 'FC Rules',
        //     href: '/admin/fc-rules',
        //     icon: Brain,
        //     roles: ['admin', 'super-admin'],
        // },
        // {
        //     title: 'Data Exercises',
        //     href: '/admin/exercises',
        //     icon: Dumbbell,
        //     roles: ['admin', 'super-admin'],
        // },
    ];

    const memberItems: NavItem[] = [
        {
            title: 'Profil Saya',
            href: '/member/profile',
            icon: Users,
            roles: ['member'],
        },
        {
            title: 'Perpanjang Membership',
            href: '/member/renew',
            icon: CreditCard,
            roles: ['member'],
        },
        {
            title: 'Riwayat Transaksi',
            href: '/member/transactions',
            icon: Receipt,
            roles: ['member'],
        },
        {
            title: 'Riwayat Check-in',
            href: '/member/checkins',
            icon: Scan,
            roles: ['member'],
        },
        // {
        //     title: 'Jadwal Latihan',
        //     href: '/member/workout',
        //     icon: CalendarDays,
        //     roles: ['member'],
        // },
    ];

    const allItems = [
        ...baseItems,
        ...staffItems,
        ...adminItems,
        ...memberItems,
    ];

    return allItems.filter((item) => {
        // Super admin bypass everything
        if (hasRole('super-admin')) {
            // Tapi tetap jangan tampilkan menu khusus member (renew, checkins, dll)
            // Kecuali Dashboard, Profil, dan Transaksi jika memang relevan (opsional)
            // Di sini kita hilangkan menu member yang spesifik untuk flow member
            if (
                item.roles?.includes('member') &&
                !item.roles?.includes('admin') &&
                !item.roles?.includes('super-admin')
            ) {
                return false;
            }
            return true;
        }

        // Jangan tampilkan menu member untuk admin/kasir
        const isStaff = hasRole(['admin', 'kasir']);
        if (
            isStaff &&
            item.roles?.includes('member') &&
            !item.roles?.includes('admin')
        ) {
            return false;
        }

        const roleMatch = item.roles ? hasRole(item.roles) : true;
        const permMatch = item.permissions
            ? hasPermission(item.permissions)
            : true;

        // If both defined, both must match. If only one, that one must match.
        if (item.roles && item.permissions) return roleMatch && permMatch;
        if (item.roles) return roleMatch;
        if (item.permissions) return permMatch;

        return true;
    });
};

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { user, hasRole, hasPermission } = useAuth();

    const mainNavItems = getNavItems(hasRole, hasPermission);
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            {/* <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link> */}
                            <Link
                                href={dashboard()}
                                prefetch
                                className="flex items-center gap-3"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500">
                                    <AppLogo />
                                </div>
                                <div className="flex flex-col text-left">
                                    <span className="text-sm font-bold">
                                        Bandy Gym
                                    </span>
                                    <span className="text-xs text-muted-foreground capitalize">
                                        {user?.roles[0]?.replace('-', ' ') ??
                                            'Member'}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
