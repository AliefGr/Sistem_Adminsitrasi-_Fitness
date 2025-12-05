import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Calendar, Mail, Phone, Plus } from 'lucide-react';

interface Member {
    id: string;
    member_code: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    status: string;
    member_type: string;
    membership_expiry: string;
    membership_plan: {
        name: string;
    };
    trainer?: {
        name: string;
    };
}

interface Props {
    members: {
        data: Member[];
        links: any[];
        meta: any;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Members', href: '/members' },
];

export default function MembersIndex({ members }: Props) {
    const getStatusColor = (status: string) => {
        const colors = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            suspended: 'bg-red-100 text-red-800',
        };
        return (
            colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
        );
    };

    const getTypeColor = (type: string) => {
        return type === 'member'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-orange-100 text-orange-800';
    };

    const isExpired = (expiryDate: string) => {
        return new Date(expiryDate) < new Date();
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Members" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Members
                        </h1>
                        <p className="text-muted-foreground">
                            Manage all gym members and their information
                        </p>
                    </div>

                    <Link href="/members/create">
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            Add Member
                        </Button>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Members
                            </CardTitle>
                            <div className="h-4 w-4 text-muted-foreground">
                                👥
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {members?.meta?.total ?? 0}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                All registered members
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Active Members
                            </CardTitle>
                            <div className="h-4 w-4 text-muted-foreground">
                                ✅
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {
                                    members.data.filter(
                                        (m) => m.status === 'active',
                                    ).length
                                }
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Currently active
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Expired
                            </CardTitle>
                            <div className="h-4 w-4 text-muted-foreground">
                                ⚠️
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {
                                    members.data.filter((m) =>
                                        isExpired(m.membership_expiry),
                                    ).length
                                }
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Need renewal
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Trainer Assigned
                            </CardTitle>
                            <div className="h-4 w-4 text-muted-foreground">
                                💪
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {members.data.filter((m) => m.trainer).length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                With personal trainer
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Members List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Member List</CardTitle>
                        <CardDescription>
                            All registered members of your gym
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {members.data.map((member) => (
                                <div
                                    key={member.id}
                                    className="flex items-center justify-between rounded-lg border p-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                            {member.name
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-semibold">
                                                    {member.name}
                                                </h4>
                                                <Badge
                                                    variant="secondary"
                                                    className={getStatusColor(
                                                        member.status,
                                                    )}
                                                >
                                                    {member.status}
                                                </Badge>
                                                <Badge
                                                    variant="outline"
                                                    className={getTypeColor(
                                                        member.member_type,
                                                    )}
                                                >
                                                    {member.member_type}
                                                </Badge>
                                                {isExpired(
                                                    member.membership_expiry,
                                                ) && (
                                                    <Badge variant="destructive">
                                                        Expired
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Mail className="h-3 w-3" />
                                                    {member.email}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Phone className="h-3 w-3" />
                                                    {member.phone}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    Expires:{' '}
                                                    {formatDate(
                                                        member.membership_expiry,
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Plan:{' '}
                                                {member.membership_plan.name} •
                                                Code: {member.member_code}
                                                {member.trainer &&
                                                    ` • Trainer: ${member.trainer.name}`}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Link href={`/members/${member.id}`}>
                                            <Button variant="outline" size="sm">
                                                View
                                            </Button>
                                        </Link>
                                        <Link
                                            href={`/members/${member.id}/edit`}
                                        >
                                            <Button variant="outline" size="sm">
                                                Edit
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {members.data.length === 0 && (
                            <div className="py-12 text-center">
                                <div className="mx-auto h-12 w-12 text-muted-foreground">
                                    👥
                                </div>
                                <h3 className="mt-4 text-lg font-semibold">
                                    No members found
                                </h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Get started by adding your first member.
                                </p>
                                <Link
                                    href="/members/create"
                                    className="mt-4 inline-block"
                                >
                                    <Button className="gap-2">
                                        <Plus className="h-4 w-4" />
                                        Add Member
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
