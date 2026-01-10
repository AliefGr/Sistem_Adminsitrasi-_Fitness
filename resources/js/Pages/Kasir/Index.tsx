// resources/js/pages/Kasir/Index.tsx
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import {
    Activity,
    Calendar,
    CreditCard,
    DollarSign,
    Scan,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState } from 'react';

// Import tab components
import DailyVisitorTab from '@/components/kasir/DailyVisitorTab';
import RegisterMemberTab from '@/components/kasir/RegisterMemberTab';
import RenewMemberTab from '@/components/kasir/RenewMemberTab';
import ScanMemberTab from '@/components/kasir/ScanMemberTab';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Kasir System', href: '/kasir' },
];

interface Stats {
    today_member_checkins: number;
    today_daily_visitors: number;
    today_revenue: number;
    expired_members: number;
}

export default function KasirIndex() {
    const [activeTab, setActiveTab] = useState('scan');
    
     const {
         props: {
             stats = {},
             dailyPlans = [],
             todayVisitors = [],
             summary = {},
             todayMemberCheckins = [],
             membership_plans = [],

             // ✅ SCAN MEMBER PROPS - INI YANG PENTING!
             scan_warning,
             checkin_count_today,
             scan_success = '',
             scan_error = '',
             member_info = null,
             checkin_info = null,

             // Daily visitor props
             success = '',
             error = '',
             receipt_number = '',
             visitor_name = '',
             price_formatted = '',
             visitor_type = '',
             amount = 0,
         },
     } = usePage<{
         stats: Stats;
         dailyPlans: any[];
         todayVisitors: any[];
         summary: any;
         todayMemberCheckins: any[];
         membership_plans: any[];

         // Scan member props
         scan_warning?: string;
         checkin_count_today?: number;
         scan_success?: string;
         scan_error?: string;
         member_info?: any;
         checkin_info?: any;

         // Daily visitor props
         success?: string;
         error?: string;
         receipt_number?: string;
         visitor_name?: string;
         price_formatted?: string;
         visitor_type?: string;
         amount?: number;
     }>();


    const tabs = [
        {
            id: 'scan',
            label: 'Scan Member',
            icon: Scan,
            component: ScanMemberTab,
        },
        {
            id: 'register',
            label: 'Daftar Member',
            icon: UserPlus,
            component: RegisterMemberTab,
        },
        {
            id: 'daily',
            label: 'Daily Visitor',
            icon: Users,
            component: DailyVisitorTab,
        },
        {
            id: 'renew',
            label: 'Renewal',
            icon: CreditCard,
            component: RenewMemberTab,
        },
    ];

    const ActiveComponent = tabs.find((tab) => tab.id === activeTab)?.component;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kasir System" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Kasir System
                        </h1>
                        <p className="text-muted-foreground">
                            All-in-one interface for front desk operations
                        </p>
                    </div>
                </div>

                {/* Today's Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Member Check-ins
                            </CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {/* {stats.today_member_checkins} */}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Today
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Daily Visitors
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {/* {stats.today_daily_visitors} */}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Today
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Today's Revenue
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {/* Rp {stats.today_revenue?.toLocaleString()} */}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Total today
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Expired Members
                            </CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {/* {stats.expired_members} */}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Need renewal
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Kasir Interface */}
                <Card>
                    <CardHeader>
                        <CardTitle>Front Desk Operations</CardTitle>
                        <CardDescription>
                            Select the appropriate action for your customer
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="w-full"
                        >
                            <TabsList className="grid w-full grid-cols-4 rounded-none rounded-t-lg border-b">
                                {tabs.map((tab) => (
                                    <TabsTrigger
                                        key={tab.id}
                                        value={tab.id}
                                        className="flex items-center gap-2"
                                    >
                                        <tab.icon className="h-4 w-4" />
                                        {tab.label}
                                    </TabsTrigger>
                                ))}
                            </TabsList>

                            <div className="p-6">
                                {ActiveComponent &&
                                    (() => {
                                        switch (activeTab) {
                                            case 'daily':
                                                return (
                                                    <DailyVisitorTab
                                                        dailyPlans={dailyPlans}
                                                        todayVisitors={
                                                            todayVisitors
                                                        }
                                                        summary={summary}
                                                        flash={{
                                                            success,
                                                            error,
                                                            receipt_number,
                                                            visitor_name,
                                                            price_formatted,
                                                            visitor_type,
                                                            amount,
                                                            
                                                        }}
                                                    />
                                                );

                                            case 'scan':
                                                return (
                                                    <ScanMemberTab
                                                        todayMemberCheckins={
                                                            todayMemberCheckins
                                                        }
                                                        scan_success={
                                                            scan_success
                                                        }
                                                        scan_error={scan_error}
                                                        member_info={
                                                            member_info
                                                        } // ✅ PASS INI!
                                                        checkin_info={
                                                            checkin_info
                                                        }
                                                        scan_warning={
                                                            scan_warning
                                                        }
                                                        checkin_count_today={
                                                            checkin_count_today
                                                        }
                                                    />
                                                );

                                            case 'register':
                                                return <RegisterMemberTab />;

                                            case 'renew':
                                                return <RenewMemberTab />;

                                            default:
                                                return null;
                                        }
                                    })()}
                            </div>
                        </Tabs>
                    </CardContent>
                </Card>

                {/* Quick Actions Footer */}
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex gap-4">
                                <span className="flex items-center gap-1">
                                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                                    System Ready
                                </span>
                                <span>
                                    Today:{' '}
                                    {new Date().toLocaleDateString('id-ID')}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                    Daily Report
                                </Button>
                                <Button variant="outline" size="sm">
                                    Print Summary
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
