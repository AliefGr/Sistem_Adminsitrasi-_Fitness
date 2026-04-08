// resources/js/Layouts/MemberLayout.tsx
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Head, Link } from '@inertiajs/react';
import {
    Bell,
    Calendar,
    CreditCard,
    Download,
    History,
    Home,
    LogOut,
    Menu,
    RefreshCw,
    User,
} from 'lucide-react';
import { useState } from 'react';

interface MemberLayoutProps {
    children: React.ReactNode;
    title?: string;
    member: any;
}

const navigation = [
    { name: 'Dashboard', href: '/member/dashboard', icon: Home },
    { name: 'Profile Saya', href: '/member/profile', icon: User },
    { name: 'Membership Saya', href: '/member/membership', icon: CreditCard },
    { name: 'Riwayat Transaksi', href: '/member/transactions', icon: History },
    { name: 'Riwayat Check-in', href: '/member/checkins', icon: Calendar },
    { name: 'Perpanjangan', href: '/member/renew', icon: RefreshCw },
];

export default function MemberLayout({
    children,
    title,
    member,
}: MemberLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={title ? `${title} - Member` : 'Member Portal'} />

            {/* Mobile sidebar */}
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetContent side="left" className="w-64 p-0">
                    <div className="flex h-full flex-col">
                        <div className="flex h-16 items-center gap-2 border-b px-4">
                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600" />
                            <span className="text-lg font-bold">Bandy Gym</span>
                        </div>
                        <nav className="flex-1 space-y-1 p-2">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <item.icon className="h-5 w-5" />
                                    <span>{item.name}</span>
                                </Link>
                            ))}
                        </nav>
                        <div className="border-t p-4">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={member?.photo_url} />
                                    <AvatarFallback>
                                        {member?.name?.[0]}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 overflow-hidden">
                                    <p className="truncate text-sm font-medium">
                                        {member?.name}
                                    </p>
                                    <p className="truncate text-xs text-gray-500">
                                        {member?.member_code}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>

            {/* Desktop layout */}
            <div className="flex">
                {/* Sidebar desktop */}
                <aside className="hidden w-64 flex-col border-r bg-white lg:flex">
                    <div className="flex h-16 items-center gap-2 border-b px-4">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600" />
                        <span className="text-lg font-bold">Bandy Gym</span>
                    </div>
                    <nav className="flex-1 space-y-1 p-4">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
                            >
                                <item.icon className="h-5 w-5" />
                                <span>{item.name}</span>
                            </Link>
                        ))}
                    </nav>
                    <div className="border-t p-4">
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarImage src={member?.photo_url} />
                                <AvatarFallback>
                                    {member?.name?.[0]}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 overflow-hidden">
                                <p className="truncate text-sm font-medium">
                                    {member?.name}
                                </p>
                                <p className="truncate text-xs text-gray-500">
                                    {member?.member_code}
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main content */}
                <div className="flex-1">
                    {/* Header */}
                    <header className="flex h-16 items-center justify-between border-b bg-white px-4">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Menu className="h-5 w-5" />
                            </Button>
                            <h1 className="text-lg font-semibold">
                                {title || 'Dashboard'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                                <Bell className="h-5 w-5" />
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="gap-2">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage
                                                src={member?.photo_url}
                                            />
                                            <AvatarFallback>
                                                {member?.name?.[0]}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="hidden md:inline">
                                            {member?.name}
                                        </span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56"
                                >
                                    <DropdownMenuLabel>
                                        My Account
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/member/profile"
                                            className="cursor-pointer"
                                        >
                                            <User className="mr-2 h-4 w-4" />
                                            Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/member/membership"
                                            className="cursor-pointer"
                                        >
                                            <CreditCard className="mr-2 h-4 w-4" />
                                            Membership
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/member/download-card"
                                            className="cursor-pointer"
                                        >
                                            <Download className="mr-2 h-4 w-4" />
                                            Download Card
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/logout"
                                            method="post"
                                            className="cursor-pointer text-red-600"
                                        >
                                            <LogOut className="mr-2 h-4 w-4" />
                                            Logout
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    {/* Page content */}
                    <main className="p-4 md:p-6">{children}</main>
                </div>
            </div>
        </div>
    );
}
