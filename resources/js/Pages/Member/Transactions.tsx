// resources/js/Pages/Member/Transactions.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import MemberLayout from '@/layouts/MemberLayout';
import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    CreditCard,
    Download,
    Eye,
    FileText,
    Filter,
    Landmark,
    Printer,
    RefreshCw,
    Search,
    Smartphone,
    Wallet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

export default function MemberTransactions({
    member,
    transactions,
    summary,
    filters,
}) {
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [dateRange, setDateRange] = useState({
        start: filters.start_date || '',
        end: filters.end_date || '',
    });
    const [type, setType] = useState(filters.type || 'all');
    const [search, setSearch] = useState(filters.search || '');

    const applyFilter = () => {
        router.get(
            '/member/transactions',
            {
                start_date: dateRange.start,
                end_date: dateRange.end,
                type: type !== 'all' ? type : null,
                search: search || null,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilter = () => {
        setDateRange({ start: '', end: '' });
        setType('all');
        setSearch('');

        router.get(
            '/member/transactions',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const viewDetail = (transaction) => {
        setSelectedTransaction(transaction);
        setShowDetail(true);
    };

    const downloadInvoice = (id) => {
        window.location.href = `/member/transactions/${id}/download`;
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            completed: {
                bg: 'bg-green-100',
                text: 'text-green-800',
                icon: CheckCircle,
            },
            pending: {
                bg: 'bg-yellow-100',
                text: 'text-yellow-800',
                icon: Clock,
            },
            failed: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
            expired: {
                bg: 'bg-gray-100',
                text: 'text-gray-800',
                icon: AlertCircle,
            },
        };

        const s = statusMap[status] || statusMap.expired;
        const Icon = s.icon;

        return (
            <Badge className={`${s.bg} ${s.text} border-0`}>
                <Icon className="mr-1 h-3 w-3" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const getPaymentIcon = (method) => {
        switch (method) {
            case 'midtrans':
                return <CreditCard className="h-4 w-4" />;
            case 'cash':
                return <Wallet className="h-4 w-4" />;
            case 'transfer':
                return <Landmark className="h-4 w-4" />;
            case 'qris':
                return <Smartphone className="h-4 w-4" />;
            default:
                return <Wallet className="h-4 w-4" />;
        }
    };

    return (
        <AppLayout title="Transaction History" member={member}>
            <Head title="Transaction History" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Transaction History
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            View all your payment transactions
                        </p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Card>
                        <CardContent className="p-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Total Transactions
                            </p>
                            <p className="text-2xl font-bold">
                                {summary.total_transactions}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Total Spent
                            </p>
                            <p className="text-2xl font-bold text-green-600">
                                {summary.total_spent_formatted}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Last Transaction
                            </p>
                            <p className="text-2xl font-bold">
                                {summary.last_transaction || '-'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filter Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Filter className="h-5 w-5" />
                            Filter Transactions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Date Range */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Start Date</Label>
                                    <Input
                                        type="date"
                                        value={dateRange.start}
                                        onChange={(e) =>
                                            setDateRange({
                                                ...dateRange,
                                                start: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <Label>End Date</Label>
                                    <Input
                                        type="date"
                                        value={dateRange.end}
                                        onChange={(e) =>
                                            setDateRange({
                                                ...dateRange,
                                                end: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Type and Search */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>Transaction Type</Label>
                                    <Select
                                        value={type}
                                        onValueChange={setType}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All Types
                                            </SelectItem>
                                            <SelectItem value="member_registration">
                                                Registration
                                            </SelectItem>
                                            <SelectItem value="member_renewal">
                                                Renewal
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Search</Label>
                                    <form
                                        onSubmit={handleSearch}
                                        className="flex gap-2"
                                    >
                                        <Input
                                            placeholder="Transaction code..."
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                        />
                                        <Button type="submit" size="icon">
                                            <Search className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={resetFilter}>
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                                <Button onClick={applyFilter}>
                                    <Filter className="mr-2 h-4 w-4" />
                                    Apply Filter
                                </Button>
                            </div>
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
                                        <TableHead>Date & Time</TableHead>
                                        <TableHead>Transaction Code</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Payment Method</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Amount
                                        </TableHead>
                                        <TableHead className="text-center">
                                            Action
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data.length > 0 ? (
                                        transactions.data.map((tx) => (
                                            <TableRow key={tx.id}>
                                                <TableCell className="whitespace-nowrap">
                                                    <div className="font-medium">
                                                        {tx.date}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {tx.time}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">
                                                    {tx.code}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {tx.type_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {getPaymentIcon(
                                                            tx.payment_method_raw,
                                                        )}
                                                        <span>
                                                            {tx.payment_method}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(tx.status)}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold whitespace-nowrap">
                                                    {tx.amount_formatted}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex justify-center gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                viewDetail(tx)
                                                            }
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                downloadInvoice(
                                                                    tx.id,
                                                                )
                                                            }
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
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
                                                className={
                                                    !link.url
                                                        ? 'cursor-not-allowed opacity-50'
                                                        : ''
                                                }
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

                {/* Transaction Detail Modal */}
                <Dialog open={showDetail} onOpenChange={setShowDetail}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Transaction Details
                            </DialogTitle>
                        </DialogHeader>

                        {selectedTransaction && (
                            <div className="space-y-4">
                                {/* Header Info */}
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Transaction Code
                                        </p>
                                        <p className="font-mono font-semibold">
                                            {selectedTransaction.code}
                                        </p>
                                    </div>
                                    {getStatusBadge(selectedTransaction.status)}
                                </div>

                                <Separator />

                                {/* Transaction Info */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Date & Time
                                        </p>
                                        <p className="font-medium">
                                            {selectedTransaction.datetime}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Type
                                        </p>
                                        <Badge variant="outline">
                                            {selectedTransaction.type_label}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Payment Method
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            {getPaymentIcon(
                                                selectedTransaction.payment_method_raw,
                                            )}
                                            <span>
                                                {
                                                    selectedTransaction.payment_method
                                                }
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Amount
                                        </p>
                                        <p className="text-xl font-bold text-green-600">
                                            {
                                                selectedTransaction.amount_formatted
                                            }
                                        </p>
                                    </div>
                                </div>

                                {/* Member Info */}
                                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                                    <p className="mb-2 font-medium">
                                        Member Information
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <span className="text-gray-500">
                                                Name:
                                            </span>
                                            <span className="ml-2 font-medium">
                                                {member.name}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">
                                                Code:
                                            </span>
                                            <span className="ml-2 font-mono">
                                                {member.member_code}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowDetail(false)}
                                    >
                                        Close
                                    </Button>
                                    <Button
                                        onClick={() =>
                                            downloadInvoice(
                                                selectedTransaction.id,
                                            )
                                        }
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        Download Invoice
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="mr-2 h-4 w-4" />
                                        Print
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
