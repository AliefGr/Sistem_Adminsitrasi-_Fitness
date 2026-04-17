import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Edit,
    Eye,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

// Simple debounce hook
function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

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
    photo_url?: string;
    membership_plan: {
        name: string;
    };
    trainer?: {
        name: string;
    };
    transactions?: Array<{
        id: string;
        status: string;
    }>;
}

interface Props {
    members: {
        data: Member[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
        per_page: number;
    };
    stats: {
        total: number;
        active: number;
        expired: number;
        pending: number;
        failed: number;
        cancelled: number;
        inactive: number;
        suspended: number;
        trainer_assigned: number;
    };
    filters: {
        search?: string;
        status?: string;
        plan?: string;
    };
    membershipPlans: Array<{ id: string; name: string }>;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Members', href: '/members' }];

export default function MembersIndex({
    members,
    stats,
    filters,
    membershipPlans,
}: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);
    const debouncedSearch = useDebounce(search, 500);

    // Effect to trigger search when debounced value changes
    useEffect(() => {
        if (debouncedSearch !== (filters.search || '')) {
            handleFilterChange('search', debouncedSearch);
        }
    }, [debouncedSearch]);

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

    const getMemberStatus = (member: Member) => {
        // Check if member has special transaction status first (prioritize latest)
        const latestTransaction = member.transactions?.[0];

        if (latestTransaction && latestTransaction.status === 'pending') {
            return {
                label: 'PENDING',
                className: 'bg-orange-100 text-orange-800 border-orange-200',
                variant: 'secondary' as const,
            };
        }

        if (latestTransaction && latestTransaction.status === 'failed') {
            return {
                label: 'FAILED',
                className: 'bg-red-100 text-red-800 border-red-200',
                variant: 'destructive' as const,
            };
        }

        if (latestTransaction && latestTransaction.status === 'cancelled') {
            return {
                label: 'CANCELLED',
                className: 'bg-gray-100 text-gray-800 border-gray-200',
                variant: 'secondary' as const,
            };
        }

        const expired = isExpired(member.membership_expiry);

        if (expired) {
            return {
                label: 'EXPIRED',
                className: 'bg-red-100 text-red-800 border-red-200',
                variant: 'destructive' as const,
            };
        }

        const statusMap: Record<string, { label: string; className: string }> =
            {
                active: {
                    label: 'ACTIVE',
                    className: 'bg-green-100 text-green-800 border-green-200',
                },
                inactive: {
                    label: 'INACTIVE',
                    className: 'bg-gray-100 text-gray-800 border-gray-200',
                },
                suspended: {
                    label: 'SUSPENDED',
                    className: 'bg-red-100 text-red-800 border-red-200',
                },
            };

        return {
            label:
                statusMap[member.status]?.label || member.status.toUpperCase(),
            className:
                statusMap[member.status]?.className ||
                'bg-gray-100 text-gray-800 border-gray-200',
            variant: 'secondary' as const,
        };
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...filters, [key]: value };
        if (!value) delete newFilters[key as keyof typeof newFilters];

        router.get('/members', newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    };

    const clearFilters = () => {
        setSearch('');
        router.get('/members', {}, { replace: true });
    };

    const handleDelete = () => {
        if (!deleteId) return;

        router.delete(`/members/${deleteId}`, {
            onSuccess: () => {
                toast.success('Member deleted successfully');
                setDeleteId(null);
            },
            onError: () => {
                toast.error('Failed to delete member');
                setDeleteId(null);
            },
        });
    };

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === members.data.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(members.data.map((m) => m.id));
        }
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;

        if (
            !confirm(
                `Are you sure you want to delete ${selectedIds.length} members? This action cannot be undone.`,
            )
        )
            return;

        setIsBulkDeleting(true);
        router.post(
            '/members/bulk-delete',
            { ids: selectedIds },
            {
                onSuccess: () => {
                    toast.success(
                        `${selectedIds.length} members deleted successfully`,
                    );
                    setSelectedIds([]);
                    setIsBulkDeleting(false);
                },
                onError: () => {
                    toast.error('Failed to delete some members');
                    setIsBulkDeleting(false);
                },
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Members" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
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
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-9">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total
                            </CardTitle>
                            <span className="text-xl">👥</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Active
                            </CardTitle>
                            <span className="text-xl">✅</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {stats.active}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pending
                            </CardTitle>
                            <span className="text-xl">⏳</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">
                                {stats.pending}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Failed
                            </CardTitle>
                            <span className="text-xl">❌</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {stats.failed}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Cancelled
                            </CardTitle>
                            <span className="text-xl">🚫</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-600">
                                {stats.cancelled}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Expired
                            </CardTitle>
                            <span className="text-xl">⚠️</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {stats.expired}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Inactive
                            </CardTitle>
                            <span className="text-xl">💤</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-400">
                                {stats.inactive}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Suspended
                            </CardTitle>
                            <span className="text-xl">⛔</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-800">
                                {stats.suspended}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                PT Assigned
                            </CardTitle>
                            <span className="text-xl">💪</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">
                                {stats.trainer_assigned}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search name, email, or code..."
                            value={search}
                            onChange={onSearchChange}
                            className="pl-10"
                        />
                    </div>

                    <Select
                        value={filters.status || 'all'}
                        onValueChange={(v) =>
                            handleFilterChange('status', v === 'all' ? '' : v)
                        }
                    >
                        <SelectTrigger className="w-full md:w-[160px]">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="expired">Expired</SelectItem>
                            <SelectItem value="pending">
                                Pending Payment
                            </SelectItem>
                            <SelectItem value="failed">
                                Failed Payment
                            </SelectItem>
                            <SelectItem value="cancelled">
                                Cancelled Payment
                            </SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.plan || 'all'}
                        onValueChange={(v) =>
                            handleFilterChange('plan', v === 'all' ? '' : v)
                        }
                    >
                        <SelectTrigger className="w-full md:w-[200px]">
                            <SelectValue placeholder="Plan" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Plans</SelectItem>
                            {membershipPlans.map((plan) => (
                                <SelectItem
                                    key={plan.id}
                                    value={plan.id.toString()}
                                >
                                    {plan.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {(filters.search || filters.status || filters.plan) && (
                        <Button
                            variant="ghost"
                            onClick={clearFilters}
                            className="gap-2"
                        >
                            <X className="h-4 w-4" />
                            Clear
                        </Button>
                    )}
                </div>

                {selectedIds.length > 0 && (
                    <div className="flex animate-in items-center gap-4 rounded-lg bg-muted/50 p-4 fade-in slide-in-from-top-2">
                        <span className="text-sm font-medium">
                            {selectedIds.length} members selected
                        </span>
                        <div className="h-4 w-px bg-border" />
                        <Button
                            variant="destructive"
                            size="sm"
                            className="gap-2"
                            onClick={handleBulkDelete}
                            disabled={isBulkDeleting}
                        >
                            <Trash2 className="h-4 w-4" />
                            Delete Selected
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedIds([])}
                        >
                            Cancel
                        </Button>
                    </div>
                )}

                {/* Members Table */}
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300"
                                        checked={
                                            selectedIds.length ===
                                                members.data.length &&
                                            members.data.length > 0
                                        }
                                        onChange={toggleSelectAll}
                                    />
                                </TableHead>
                                <TableHead className="w-[80px]">No</TableHead>
                                <TableHead>Member</TableHead>
                                <TableHead className="hidden lg:table-cell">
                                    Contact
                                </TableHead>
                                <TableHead className="hidden md:table-cell">
                                    Plan
                                </TableHead>
                                <TableHead className="hidden text-center lg:table-cell">
                                    Status
                                </TableHead>
                                <TableHead className="hidden sm:table-cell">
                                    Expiry
                                </TableHead>
                                <TableHead className="pr-6 text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {members.data.map((member, index) => (
                                <TableRow key={member.id} className="group">
                                    <TableCell>
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300"
                                            checked={selectedIds.includes(
                                                member.id,
                                            )}
                                            onChange={() =>
                                                toggleSelect(member.id)
                                            }
                                        />
                                    </TableCell>
                                    <TableCell className="w-[80px] text-center text-xs font-medium text-muted-foreground">
                                        {(members.current_page - 1) *
                                            members.per_page +
                                            index +
                                            1}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9 border">
                                                <AvatarImage
                                                    src={member.photo_url}
                                                    alt={member.name}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-xs text-primary">
                                                    {member.name
                                                        .substring(0, 2)
                                                        .toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col">
                                                <span className="mb-1 text-sm leading-none font-semibold">
                                                    {member.name}
                                                </span>
                                                <span className="hidden text-xs text-muted-foreground sm:inline lg:hidden">
                                                    {member.email}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <div className="text-sm font-medium">
                                            {member.phone}
                                        </div>
                                        <div className="text-[10px] text-muted-foreground">
                                            {member.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        <div className="text-sm">
                                            {member.membership_plan.name}
                                        </div>
                                        {member.trainer && (
                                            <div className="text-[10px] text-muted-foreground italic">
                                                Trainer: {member.trainer.name}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="hidden text-center lg:table-cell">
                                        <Badge
                                            className={`px-2 py-0 text-[10px] ${getMemberStatus(member).className}`}
                                        >
                                            {getMemberStatus(member).label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                        <div className="flex items-center gap-1.5 text-xs">
                                            <Calendar className="h-3 w-3 text-muted-foreground" />
                                            {formatDate(
                                                member.membership_expiry,
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="pr-4 text-right">
                                        <div className="flex justify-end gap-1">
                                            <Link
                                                href={`/members/${member.id}`}
                                            >
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Link
                                                href={`/members/${member.id}/edit`}
                                            >
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-blue-600"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                                onClick={() =>
                                                    setDeleteId(member.id)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {members.data.length === 0 && (
                        <div className="flex flex-col items-center justify-center bg-muted/20 py-20">
                            <div className="mb-4 h-12 w-12 text-3xl text-muted-foreground/50">
                                {['pending', 'failed', 'cancelled'].includes(
                                    filters.status || '',
                                )
                                    ? '⏳'
                                    : '👥'}
                            </div>
                            <h3 className="text-lg font-semibold">
                                {filters.status === 'pending'
                                    ? 'No Pending Payments'
                                    : filters.status === 'failed'
                                      ? 'No Failed Payments'
                                      : filters.status === 'cancelled'
                                        ? 'No Cancelled Payments'
                                        : filters.status === 'inactive'
                                          ? 'No Inactive Members'
                                          : filters.status === 'suspended'
                                            ? 'No Suspended Members'
                                            : 'No members found'}
                            </h3>
                            <p className="mb-4 max-w-[300px] text-center text-sm text-muted-foreground">
                                {filters.status === 'pending'
                                    ? 'Great! There are no members with pending payments at the moment.'
                                    : filters.status === 'failed'
                                      ? 'Excellent! No members have failed payments.'
                                      : filters.status === 'cancelled'
                                        ? 'All good! No members have cancelled payments.'
                                        : filters.status === 'inactive'
                                          ? 'There are no inactive members currently.'
                                          : filters.status === 'suspended'
                                            ? 'Great! No members are currently suspended.'
                                            : "Try adjusting your search or filters to find what you're looking for."}
                            </p>
                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                size="sm"
                            >
                                Clear Filters
                            </Button>
                        </div>
                    )}
                </Card>

                {/* Pagination */}
                {members.last_page > 1 && (
                    <div className="flex items-center justify-between px-2">
                        <div className="text-xs text-muted-foreground">
                            Showing{' '}
                            <span className="font-medium">
                                {(members.current_page - 1) * members.per_page +
                                    1}
                            </span>{' '}
                            to{' '}
                            <span className="font-medium">
                                {Math.min(
                                    members.current_page * members.per_page,
                                    members.total,
                                )}
                            </span>{' '}
                            of{' '}
                            <span className="font-medium">{members.total}</span>{' '}
                            results
                        </div>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                disabled={members.current_page === 1}
                                onClick={() => router.get(members.links[0].url)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <div className="flex items-center px-3 text-xs font-medium">
                                Page {members.current_page} of{' '}
                                {members.last_page}
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                disabled={
                                    members.current_page === members.last_page
                                }
                                onClick={() =>
                                    router.get(
                                        members.links[members.links.length - 1]
                                            .url,
                                    )
                                }
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <AlertDialog
                open={!!deleteId}
                onOpenChange={(open) => !open && setDeleteId(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently
                            delete the member's data and all related information
                            from the system.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Delete Member
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
