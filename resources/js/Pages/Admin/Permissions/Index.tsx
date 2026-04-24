// resources/js/Pages/Admin/Permissions/Index.tsx
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { CheckCircle, Info, Loader2, RefreshCw, Shield, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Manajemen Akses', href: '/permissions' },
];

const ROLE_STYLE: Record<string, { accent: string; pill: string; badge: string }> = {
    admin: {
        accent:  '#3b82f6',
        pill:    'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
        badge:   'bg-blue-500',
    },
    kasir: {
        accent:  '#f59e0b',
        pill:    'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
        badge:   'bg-amber-500',
    },
};

const PERMISSION_LABELS: Record<string, string> = {
    // Member
    'view members':           'Lihat Data Member',
    'create members':         'Tambah Member',
    'edit members':           'Edit Member',
    'delete members':         'Hapus Member',
    // Kasir
    'access kasir':           'Akses Modul Kasir',
    'scan members':           'Scan Check-in',
    'print cards':            'Cetak Kartu Member',
    // Pembayaran
    'view payments':          'Lihat Pembayaran',
    'create payments':        'Tambah Pembayaran',
    'edit payments':          'Edit/Update Pembayaran',
    // Paket
    'view membership_plans':  'Lihat Paket',
    'create membership_plans':'Tambah Paket',
    'edit membership_plans':  'Edit Paket',
    'delete membership_plans':'Hapus Paket',
    // Laporan
    'view reports':           'Lihat Laporan',
    // Pengaturan
    'manage settings':        'Kelola Pengaturan',
};

export default function PermissionsIndex({ roles, permissionMap }: any) {
    // Local state: map role name -> Set of active permissions
    const [rolePerms, setRolePerms] = useState<Record<string, Set<string>>>(() => {
        const init: Record<string, Set<string>> = {};
        roles.forEach((r: any) => { init[r.name] = new Set(r.permissions); });
        return init;
    });
    const [saving, setSaving] = useState<Record<string, boolean>>({});

    const toggle = (roleName: string, perm: string) => {
        setRolePerms(prev => {
            const next = new Set(prev[roleName]);
            next.has(perm) ? next.delete(perm) : next.add(perm);
            return { ...prev, [roleName]: next };
        });
    };

    const saveRole = async (roleName: string) => {
        setSaving(prev => ({ ...prev, [roleName]: true }));
        try {
            await axios.put(`/permissions/${roleName}`, {
                permissions: Array.from(rolePerms[roleName]),
            });
            toast.success(`Permission role ${roleName} berhasil disimpan.`);
        } catch {
            toast.error('Gagal menyimpan permission.');
        } finally {
            setSaving(prev => ({ ...prev, [roleName]: false }));
        }
    };

    const toggleModule = (roleName: string, perms: string[]) => {
        const current = rolePerms[roleName];
        const allActive = perms.every(p => current.has(p));
        setRolePerms(prev => {
            const next = new Set(prev[roleName]);
            perms.forEach(p => allActive ? next.delete(p) : next.add(p));
            return { ...prev, [roleName]: next };
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Akses" />
            <div className="flex flex-col gap-5 p-4 md:p-6">

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Manajemen Akses</h1>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Atur permission yang dimiliki setiap role dalam sistem
                        </p>
                    </div>
                </div>

                {/* Info Banner */}
                <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                    <p className="text-sm text-blue-700">
                        Perubahan permission bersifat instan. Klik <strong>Simpan</strong> pada setiap role setelah selesai mengatur.
                        Permission Super Admin tidak dapat diubah.
                    </p>
                </div>

                {/* Role Cards */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {roles.map((role: any) => {
                        const style = ROLE_STYLE[role.name] ?? { accent: '#94a3b8', pill: 'bg-gray-100 text-gray-700 ring-1 ring-gray-200', badge: 'bg-gray-500' };
                        const currentPerms = rolePerms[role.name] ?? new Set();
                        const totalPerms   = Object.values(permissionMap as Record<string, string[]>).flat().length;
                        const activeCount  = currentPerms.size;

                        return (
                            <div key={role.name} className="relative overflow-hidden rounded-2xl border bg-card shadow-sm">
                                <div className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: style.accent }} />

                                {/* Card Header */}
                                <div className="flex items-center justify-between border-b px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.badge}`}>
                                            <Shield className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold capitalize">{role.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {activeCount} / {totalPerms} permission aktif
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => saveRole(role.name)}
                                        disabled={saving[role.name]}
                                        className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-60"
                                    >
                                        {saving[role.name]
                                            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            : <CheckCircle className="h-3.5 w-3.5" />}
                                        Simpan
                                    </button>
                                </div>

                                {/* Permission Groups */}
                                <div className="divide-y divide-border/50">
                                    {Object.entries(permissionMap as Record<string, string[]>).map(([groupName, perms]) => {
                                        const allActive = perms.every(p => currentPerms.has(p));
                                        const someActive = perms.some(p => currentPerms.has(p));
                                        return (
                                            <div key={groupName} className="px-5 py-3">
                                                {/* Group header */}
                                                <div className="mb-2.5 flex items-center justify-between">
                                                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{groupName}</p>
                                                    <button
                                                        onClick={() => toggleModule(role.name, perms)}
                                                        className={`text-[10px] font-semibold transition-colors ${allActive ? 'text-orange-500 hover:text-orange-700' : 'text-muted-foreground hover:text-foreground'}`}
                                                    >
                                                        {allActive ? 'Nonaktifkan Semua' : 'Aktifkan Semua'}
                                                    </button>
                                                </div>
                                                {/* Permission toggles */}
                                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                    {perms.map(perm => {
                                                        const active = currentPerms.has(perm);
                                                        return (
                                                            <label key={perm} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border bg-muted/20 px-3 py-2 transition-colors hover:bg-muted/40">
                                                                <span className="text-xs font-medium">{PERMISSION_LABELS[perm] ?? perm}</span>
                                                                {/* Custom Toggle */}
                                                                <button
                                                                    onClick={() => toggle(role.name, perm)}
                                                                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${active ? 'bg-orange-500' : 'bg-muted-foreground/30'}`}
                                                                >
                                                                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-4' : 'translate-x-0.5'}`} />
                                                                </button>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    {/* Super Admin Info Card */}
                    <div className="relative overflow-hidden rounded-2xl border bg-card shadow-sm lg:col-span-2">
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-violet-500" />
                        <div className="flex items-center gap-4 p-5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500">
                                <ShieldCheck className="h-4 w-4 text-white" />
                            </div>
                            <div>
                                <p className="font-semibold">Super Admin</p>
                                <p className="text-xs text-muted-foreground">
                                    Memiliki akses penuh ke seluruh fitur sistem — permission tidak dapat dibatasi.
                                </p>
                            </div>
                            <div className="ml-auto">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-violet-200">
                                    <CheckCircle className="h-3 w-3" /> Full Access
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
