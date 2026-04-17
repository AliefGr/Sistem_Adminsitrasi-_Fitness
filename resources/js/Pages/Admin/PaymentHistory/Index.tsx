// resources/js/Pages/Admin/PaymentHistory/Index.tsx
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
// import AdminLayout from '@/layouts/admin-layout';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import {
    Ban,
    CheckCircle,
    Clock,
    Eye,
    Filter,
    MoreHorizontal,
    RefreshCw,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function PaymentHistory({
    transactions,
    filters,
    statusOptions,
    paymentMethodOptions,
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method || 'all',
    );
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [updating, setUpdating] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const applyFilter = () => {
        router.get(
            '/admin/payments',
            {
                search: search || null,
                status: status !== 'all' ? status : null,
                payment_method: paymentMethod !== 'all' ? paymentMethod : null,
                start_date: startDate || null,
                end_date: endDate || null,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilter = () => {
        setSearch('');
        setStatus('all');
        setPaymentMethod('all');
        setStartDate('');
        setEndDate('');
        router.get('/admin/payments', {}, { preserveState: true });
    };

    const viewDetail = (id) => {
        router.get(`/admin/payments/${id}`);
    };

    const updateStatus = async (id, newStatus) => {
        if (!confirm(`Change status to ${newStatus.toUpperCase()}?`)) return;

        setUpdating(true);

        try {
            const response = await axios.put(`/admin/payments/${id}/status`, {
                status: newStatus,
            });

            if (response.data.success) {
                toast.success(response.data.message);
                router.reload();
            }
        } catch (error) {
            toast.error(
                error.response?.data?.error || 'Failed to update status',
            );
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            const response = await axios.delete(`/admin/payments/${deleteId}`);

            if (response.data.success) {
                toast.success(response.data.message);
                setDeleteId(null);
                router.reload();
            }
        } catch (error) {
            toast.error(
                error.response?.data?.error || 'Failed to delete transaction',
            );
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            completed: (
                <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="mr-1 h-3 w-3" /> Success
                </Badge>
            ),
            pending: (
                <Badge className="bg-yellow-100 text-yellow-800">
                    <Clock className="mr-1 h-3 w-3" /> Pending
                </Badge>
            ),
            failed: (
                <Badge className="bg-red-100 text-red-800">
                    <XCircle className="mr-1 h-3 w-3" /> Failed
                </Badge>
            ),
            cancelled: (
                <Badge className="bg-gray-100 text-gray-800">
                    <Ban className="mr-1 h-3 w-3" /> Cancelled
                </Badge>
            ),
        };
        return badges[status] || <Badge>{status}</Badge>;
    };

    return (
        <AppLayout>
            <Head title="Payment History" />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Payment History</h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Manage all member payment transactions
                        </p>
                    </div>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Filter className="h-5 w-5" />
                            Filter
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                            <div>
                                <Label>Search</Label>
                                <Input
                                    placeholder="Invoice / Member name..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyPress={(e) =>
                                        e.key === 'Enter' && applyFilter()
                                    }
                                />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={setStatus}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Status
                                        </SelectItem>
                                        {statusOptions.map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {s.charAt(0).toUpperCase() +
                                                    s.slice(1)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Payment Method</Label>
                                <Select
                                    value={paymentMethod}
                                    onValueChange={setPaymentMethod}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Methods" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Methods
                                        </SelectItem>
                                        {paymentMethodOptions.map((m) => (
                                            <SelectItem key={m} value={m}>
                                                {m === 'midtrans'
                                                    ? 'Online'
                                                    : m
                                                          .charAt(0)
                                                          .toUpperCase() +
                                                      m.slice(1)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Start Date</Label>
                                <Input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                />
                            </div>
                            <div>
                                <Label>End Date</Label>
                                <Input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <Button variant="outline" onClick={resetFilter}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Reset
                            </Button>
                            <Button onClick={applyFilter}>
                                <Filter className="mr-2 h-4 w-4" />
                                Apply Filter
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Transactions Table */}
                <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Invoice</TableHead>
                                        <TableHead>Member</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead className="text-right">
                                            Amount
                                        </TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-center">
                                            Action
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data.length > 0 ? (
                                        transactions.data.map((tx) => (
                                            <TableRow key={tx.id}>
                                                <TableCell className="font-mono text-sm">
                                                    {tx.invoice}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {tx.member_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {tx.member_code}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">
                                                    {tx.date}
                                                </TableCell>
                                                <TableCell>{tx.plan}</TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {tx.amount_formatted}
                                                </TableCell>
                                                <TableCell>
                                                    {tx.payment_method}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(tx.status)}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    viewDetail(
                                                                        tx.id,
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View Details
                                                            </DropdownMenuItem>
                                                            {tx.status ===
                                                                'pending' && (
                                                                <>
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            updateStatus(
                                                                                tx.id,
                                                                                'completed',
                                                                            )
                                                                        }
                                                                    >
                                                                        <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                                                        <span className="text-green-600">
                                                                            Mark
                                                                            as
                                                                            Success
                                                                        </span>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            updateStatus(
                                                                                tx.id,
                                                                                'failed',
                                                                            )
                                                                        }
                                                                    >
                                                                        <XCircle className="mr-2 h-4 w-4 text-red-600" />
                                                                        <span className="text-red-600">
                                                                            Mark
                                                                            as
                                                                            Failed
                                                                        </span>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            updateStatus(
                                                                                tx.id,
                                                                                'cancelled',
                                                                            )
                                                                        }
                                                                    >
                                                                        <Ban className="mr-2 h-4 w-4 text-gray-600" />
                                                                        <span className="text-gray-600">
                                                                            Mark
                                                                            as
                                                                            Cancelled
                                                                        </span>
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() =>
                                                                    setDeleteId(
                                                                        tx.id,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-8 text-center text-gray-500"
                                            >
                                                No transactions found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {transactions.links &&
                            transactions.links.length > 3 && (
                                <div className="border-t p-4">
                                    <div className="flex flex-wrap justify-center gap-1">
                                        {transactions.links.map((link, i) => (
                                            <Button
                                                key={i}
                                                variant={
                                                    link.active
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                size="sm"
                                                onClick={() =>
                                                    link.url &&
                                                    router.get(link.url)
                                                }
                                                disabled={!link.url}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                    </CardContent>
                </Card>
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
                            delete this transaction record from the system.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Delete Transaction
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
