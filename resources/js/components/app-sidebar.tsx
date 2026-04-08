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
import { dashboard } from '@/routes';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BarChart3, BookOpen, CreditCard, Dumbbell, Folder, LayoutGrid, Receipt, Scan, Settings, Users } from 'lucide-react';
import AppLogo from './app-logo';
import { useAuth } from '@/hooks/useAuth';
import { type MainNavItem } from '@/types';


const getNavItems = (userRoles: string[]): NavItem[] => {
    const baseItems: MainNavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
            roles: ['super-admin', 'admin', 'kasir', 'member'],
        },
    ];

    const staffItems: MainNavItem[] = [
        {
            title: 'Kasir System',
            icon: CreditCard,
            roles: ['admin', 'super-admin'],
            href: '/kasir',
        },
        {
            title: 'Data Member',
            href: '/members',
            icon: Users,
            roles: ['super-admin', 'admin', 'kasir'],
        },
        //    {
        //        title: 'Payment History',
        //        href: '/payments',
        //        icon: Receipt,
        //        roles: ['super-admin', 'admin', 'kasir'],
        //    },
    ];

    const SuperAdminItems: NavItem[] = [
        {
            title: 'Reports',
            href: '/reports',
            icon: BarChart3,
            roles: ['super-admin', 'admin'],
            subItems: [
                {
                    title: 'Revenue',
                    href: '/reports/revenue',
                    icon: Receipt,
                    roles: ['super-admin', 'admin'],
                },
                {
                    title: 'Members',
                    href: '/reports/members',
                    icon: Receipt,
                    roles: ['super-admin', 'admin'],
                },
                {
                    title: 'Visitors',
                    href: '/reports/visitors',
                    icon: Receipt,
                    roles: ['super-admin', 'admin'],
                },
                {
                    title: 'Renewals',
                    href: '/reports/renewals',
                    icon: Receipt,
                    roles: ['super-admin', 'admin'],
                },
            ],
        },
        {
            title: 'Data Master',
            href: '/membership-plans',
            icon: Dumbbell,
            roles: ['super-admin'],
            subItems: [
                {
                    title: 'Manage Plans',
                    href: '/membership-plans',
                    icon: Dumbbell,
                    roles: ['super-admin', 'admin'],
                },
            ],
        },
        {
            title: 'User Management',
            icon: Dumbbell,
            roles: ['super-admin'],
            subItems: [
                {
                    title: 'Manage Users',
                    href: '/users',
                    icon: Dumbbell,
                    roles: ['super-admin', 'admin'],
                },
            ],
        },
        {
            title: 'Settings',
            href: '/settings',
            icon: Settings,
            roles: ['super-admin', 'admin'],
        },
        {
            title: 'super admin',
            href: '/settings',
            icon: Settings,
            roles: ['super-admin', 'admin'],
        },
    ];

    const memberItems: NavItem[] = [
        {
            title: 'My Profilee',
            href: '/member/profile',
            icon: Users,
            roles: ['member'],
        },
        {
            title: 'Renew Membership',
            href: '/member/renew',
            icon: Users,
            roles: ['member'],
        },
        {
            title: 'Transaction History',
            href: '/member/transactions',
            icon: Users,
            roles: ['member'],
        },
        {
            title: 'Chekins History',
            href: '/member/checkins',
            icon: Users,
            roles: ['member'],
        },
        {
            title: 'My Payments Member',
            href: '/my-payments',
            icon: Receipt,
            roles: ['member'],
        },
    ];

    // Gabungkan semua items dan filter berdasarkan role user
    return [
        ...baseItems,
        ...staffItems,
        ...SuperAdminItems,
        ...memberItems,
    ].filter((item) => item.roles.some((role) => userRoles.includes(role)));
}

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { user } = useAuth();

    const mainNavItems = getNavItems(user?.roles || [])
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
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
                                    <AppLogo />
                                </div>
                                <div className="flex flex-col text-left">
                                    <span className="text-sm font-bold">
                                        FitPro Gym
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {user?.roles[0]
                                            ? user.roles[0].replace('-', ' ')
                                            : 'Member'}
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
