// resources/js/Pages/Admin/UserManagement/Index.tsx
import Authorized from '@/components/Authorized';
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
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    Edit,
    Filter,
    Key,
    MoreHorizontal,
    Phone,
    Plus,
    RefreshCw,
    Shield,
    ShieldCheck,
    Trash2,
    UserCheck,
    UserX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const ROLE_CONFIG: Record<string, { label: string; className: string }> = {
    'super-admin': {
        label: 'Super Admin',
        className:
            'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    },
    admin: {
        label: 'Admin',
        className:
            'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    },
    kasir: {
        label: 'Kasir',
        className:
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    },
};

interface UserRow {
    id: number;
    name: string;
    email: string;
    phone?: string;
    role: string;
    role_label: string;
    is_active: boolean;
    avatar_url?: string;
    last_login?: string;
    created_at: string;
}

export default function UserManagement({ users, roles, filters }: any) {
    const { props } = usePage<any>();
    const flash = props.flash as any;

    const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
    const [search, setSearch] = useState(filters.search || '');
    const [role, setRole] = useState(filters.role || 'all');
    const [status, setStatus] = useState(filters.status || 'all');

    // Target user for single delete modal
    const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);

    // Tampilkan flash message hanya sekali saat mount / saat flash berubah
    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash?.success, flash?.error]);

    const applyFilter = () =>
        router.get(
            '/users',
            {
                search: search || null,
                role: role !== 'all' ? role : null,
                status: status !== 'all' ? status : null,
            },
            { preserveState: true, preserveScroll: true },
        );

    const resetFilter = () => {
        setSearch('');
        setRole('all');
        setStatus('all');
        router.get('/users', {}, { preserveState: true });
    };

    const handleResetPassword = async (user: UserRow) => {
        if (!confirm(`Reset password untuk ${user.name}?`)) return;
        try {
            const res = await axios.post(`/users/${user.id}/reset-password`);
            if (res.data.success) {
                toast.success(res.data.message);
                if (res.data.warning) toast.warning(res.data.warning);
            }
        } catch {
            toast.error('Gagal mereset password.');
        }
    };

    // Confirm delete from modal
    const confirmDelete = () => {
        if (!deleteTarget) return;
        router.delete(`/users/${deleteTarget.id}`, {
            onFinish: () => setDeleteTarget(null),
        });
    };

    const toggleSelectAll = () => {
        setSelectedUsers(
            selectedUsers.length === users.data.length
                ? []
                : users.data.map((u: UserRow) => u.id),
        );
    };

    const toggleSelect = (id: number) => {
        setSelectedUsers((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
        );
    };

    const bulkAction = (action: string) => {
        if (selectedUsers.length === 0) {
            toast.error('Pilih user terlebih dahulu.');
            return;
        }
        const labels: Record<string, string> = {
            activate: 'mengaktifkan',
            deactivate: 'menonaktifkan',
            delete: 'menghapus',
        };
        if (!confirm(`Yakin ${labels[action]} ${selectedUsers.length} akun?`)) return;
        router.post(
            '/users/bulk-action',
            { action, user_ids: selectedUsers },
            {
                onSuccess: () => {
                    setSelectedUsers([]);
                },
            },
        );
    };

    return (
        <AppLayout>
            <Head title="Manajemen User" />
            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold">
                            <Shield className="h-6 w-6 text-primary" />
                            Manajemen User
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola akun admin dan kasir — {users.total} akun
                            terdaftar
                        </p>
                    </div>
                    <Authorized permissions="create users">
                        <Button asChild>
                            <Link href="/users/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah User
                            </Link>
                        </Button>
                    </Authorized>
                </div>

                {/* Filter */}
                <Card>
                    <CardContent className="p-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                            <Input
                                placeholder="Cari nama, email, atau no. HP..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && applyFilter()
                                }
                            />
                            <Select value={role} onValueChange={setRole}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Role
                                    </SelectItem>
                                    {roles.map((r: any) => (
                                        <SelectItem key={r.name} value={r.name}>
                                            {r.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Status
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Aktif
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Nonaktif
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Button
                                    onClick={applyFilter}
                                    className="flex-1"
                                >
                                    <Filter className="mr-2 h-4 w-4" />
                                    Filter
                                </Button>
                                <Button variant="outline" onClick={resetFilter}>
                                    <RefreshCw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Bulk Actions */}
                        {selectedUsers.length > 0 && (
                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
                                <span className="text-sm font-medium text-muted-foreground">
                                    {selectedUsers.length} dipilih
                                </span>
                                <Authorized permissions="edit users">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => bulkAction('activate')}
                                    >
                                        <UserCheck className="mr-1.5 h-4 w-4" />
                                        Aktifkan
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => bulkAction('deactivate')}
                                    >
                                        <UserX className="mr-1.5 h-4 w-4" />
                                        Nonaktifkan
                                    </Button>
                                </Authorized>
                                <Authorized permissions="delete users">
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => bulkAction('delete')}
                                    >
                                        <Trash2 className="mr-1.5 h-4 w-4" />
                                        Hapus
                                    </Button>
                                </Authorized>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Tabel User */}
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-10">
                                        <input
                                            type="checkbox"
                                            checked={
                                                selectedUsers.length ===
                                                    users.data.length &&
                                                users.data.length > 0
                                            }
                                            onChange={toggleSelectAll}
                                            className="rounded border-gray-300"
                                        />
                                    </TableHead>
                                    <TableHead>Karyawan</TableHead>
                                    <TableHead>No. HP</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Login Terakhir</TableHead>
                                    <TableHead>Bergabung</TableHead>
                                    <TableHead className="text-right">
                                        Aksi
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.length > 0 ? (
                                    users.data.map((user: UserRow) => {
                                        const roleConf = ROLE_CONFIG[
                                            user.role
                                        ] ?? {
                                            label: user.role_label,
                                            className:
                                                'bg-gray-100 text-gray-800',
                                        };
                                        return (
                                            <TableRow
                                                key={user.id}
                                                className="hover:bg-muted/50"
                                            >
                                                <TableCell>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedUsers.includes(
                                                            user.id,
                                                        )}
                                                        onChange={() =>
                                                            toggleSelect(
                                                                user.id,
                                                            )
                                                        }
                                                        className="rounded border-gray-300"
                                                    />
                                                </TableCell>

                                                {/* Nama + Avatar */}
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-9 w-9 shrink-0">
                                                            <AvatarImage
                                                                src={
                                                                    user.avatar_url
                                                                }
                                                            />
                                                            <AvatarFallback className="bg-primary/20 text-xs font-bold text-primary">
                                                                {user.name
                                                                    .split(' ')
                                                                    .map(
                                                                        (n) =>
                                                                            n[0],
                                                                    )
                                                                    .join('')
                                                                    .toUpperCase()
                                                                    .slice(
                                                                        0,
                                                                        2,
                                                                    )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {user.name}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    {user.phone ? (
                                                        <span className="flex items-center gap-1 text-sm">
                                                            <Phone className="h-3 w-3 text-muted-foreground" />
                                                            {user.phone}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground">
                                                            —
                                                        </span>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <Badge
                                                        className={
                                                            roleConf.className
                                                        }
                                                    >
                                                        {roleConf.label}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell>
                                                    {user.is_active ? (
                                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                                            <ShieldCheck className="mr-1 h-3 w-3" />
                                                            Aktif
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="secondary">
                                                            Nonaktif
                                                        </Badge>
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-sm text-muted-foreground">
                                                    {user.last_login ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {user.created_at}
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    <Authorized
                                                        permissions={['edit users', 'delete users']}
                                                        fallback={
                                                            <span className="text-xs text-muted-foreground">
                                                                —
                                                            </span>
                                                        }
                                                    >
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
                                                                <DropdownMenuLabel>
                                                                    Aksi
                                                                </DropdownMenuLabel>
                                                                <Authorized permissions="edit users">
                                                                    <DropdownMenuItem
                                                                        asChild
                                                                    >
                                                                        <Link
                                                                            href={`/users/${user.id}/edit`}
                                                                        >
                                                                            <Edit className="mr-2 h-4 w-4" />
                                                                            Edit Data
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            handleResetPassword(
                                                                                user,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Key className="mr-2 h-4 w-4" />
                                                                        Reset Password
                                                                    </DropdownMenuItem>
                                                                </Authorized>
                                                                <Authorized permissions="delete users">
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onClick={() =>
                                                                            setDeleteTarget(user)
                                                                        }
                                                                        className="text-red-600 focus:text-red-600"
                                                                    >
                                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                                        Hapus Akun
                                                                    </DropdownMenuItem>
                                                                </Authorized>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </Authorized>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="py-12 text-center text-muted-foreground"
                                        >
                                            Tidak ada user ditemukan
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {users.links && users.links.length > 3 && (
                            <div className="border-t p-4">
                                <div className="flex flex-wrap justify-center gap-1">
                                    {users.links.map((link: any, i: number) => (
                                        <Button
                                            key={i}
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                link.url && router.get(link.url)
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

            {/* ── Delete Confirmation Modal ── */}
            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Akun User?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Akun{' '}
                            <span className="font-semibold text-foreground">
                                {deleteTarget?.name}
                            </span>{' '}
                            ({deleteTarget?.role_label}) akan dihapus permanen
                            dari sistem. Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Ya, Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
