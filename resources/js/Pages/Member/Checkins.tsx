import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Head, router } from '@inertiajs/react';
import {
    Activity,
    Calendar,
    CalendarCheck,
    Clock,
    Filter,
    RefreshCw,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export default function MemberCheckins({
    member,
    checkins,
    summary,
    chartData,
    filters,
    filterOptions,
}) {
    const [selectedYear, setSelectedYear] = useState(
        filters.year?.toString() || new Date().getFullYear().toString(),
    );
    const [selectedMonth, setSelectedMonth] = useState(filters.month || 'all');

    const applyFilter = () => {
        router.get(
            '/member/checkins',
            {
                year: selectedYear,
                month: selectedMonth !== 'all' ? selectedMonth : null,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilter = () => {
        setSelectedYear(new Date().getFullYear().toString());
        setSelectedMonth('all');

        router.get(
            '/member/checkins',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const getStatusBadge = (status) => {
        if (status === 'completed') {
            return (
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 bg-emerald-50 text-emerald-700 ring-emerald-200">
                    Selesai
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 bg-amber-50 text-amber-700 ring-amber-200 animate-pulse">
                    Aktif
                </span>
            );
        }
    };

    const getDayColor = (day) => {
        const colors = {
            Senin: 'text-blue-600',
            Selasa: 'text-emerald-600',
            Rabu: 'text-violet-600',
            Kamis: 'text-orange-600',
            Jumat: 'text-rose-600',
            Sabtu: 'text-indigo-600',
            Minggu: 'text-pink-600',
        };
        return colors[day] || 'text-muted-foreground';
    };

    return (
        <AppLayout
            title="Riwayat Check-in"
            member={member}
            breadcrumbs={[
                { title: 'Dashboard', href: '/member/dashboard' },
                { title: 'Riwayat Check-in', href: '/member/checkins' },
            ]}
        >
            <Head title="Riwayat Check-in" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* ── Header ── */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-bold tracking-tight">
                        Riwayat Check-in 🏃‍♂️
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pantau absensi dan durasi latihan Anda secara berkala.
                    </p>
                </div>

                {/* ── Summary Stats ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Check-in',
                            value: summary.total_checkins,
                            icon: CalendarCheck,
                            iconColor: 'text-sky-500',
                            iconBg: 'bg-sky-50',
                            accent: '#0ea5e9'
                        },
                        {
                            label: 'Bulan Ini',
                            value: summary.checkins_this_month,
                            icon: Activity,
                            iconColor: 'text-emerald-500',
                            iconBg: 'bg-emerald-50',
                            accent: '#10b981'
                        },
                        {
                            label: 'Total Jam',
                            value: summary.total_hours_formatted,
                            icon: Clock,
                            iconColor: 'text-violet-500',
                            iconBg: 'bg-violet-50',
                            accent: '#8b5cf6'
                        },
                        {
                            label: 'Rata-rata Durasi',
                            value: summary.avg_duration,
                            icon: TrendingUp,
                            iconColor: 'text-orange-500',
                            iconBg: 'bg-orange-50',
                            accent: '#f97316'
                        },
                    ].map((card) => (
                        <div key={card.label} className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: card.accent }} />
                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{card.label}</p>
                                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}>
                                    <card.icon className={`h-4 w-4 ${card.iconColor}`} />
                                </span>
                            </div>
                            <div>
                                <p className="text-xl font-bold tabular-nums leading-none">{card.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Last Check-in ── */}
                <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white shadow-md">
                    <div className="relative z-10 flex items-center gap-4">
                        <div className="rounded-xl bg-white/10 p-3 backdrop-blur-md">
                            <Calendar className="h-6 w-6 text-orange-400" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Check-in Terakhir</p>
                            <p className="text-lg font-bold">{summary.last_checkin || 'Belum ada riwayat check-in'}</p>
                        </div>
                    </div>
                    <div className="absolute right-0 top-0 -mr-8 -mt-8 h-32 w-32 rounded-full bg-orange-500/10 blur-3xl" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* ── Attendance Trend ── */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-2 px-1">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tren Kehadiran (6 Bulan Terakhir)</h2>
                        </div>
                        <div className="rounded-2xl border bg-card p-6 shadow-sm">
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis 
                                            dataKey="month" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#64748b', fontSize: 12 }} 
                                        />
                                        <YAxis 
                                            allowDecimals={false} 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#64748b', fontSize: 12 }} 
                                        />
                                        <Tooltip 
                                            cursor={{ fill: '#f8fafc' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="#f97316"
                                            radius={[4, 4, 0, 0]}
                                            name="Check-ins"
                                            barSize={32}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* ── Filters ── */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 px-1">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Filter Data</h2>
                        </div>
                        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-tight">Tahun</label>
                                <Select value={selectedYear} onValueChange={setSelectedYear}>
                                    <SelectTrigger className="h-10 rounded-xl">
                                        <SelectValue placeholder="Pilih Tahun" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filterOptions.years.map((year) => (
                                            <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-muted-foreground uppercase tracking-tight">Bulan</label>
                                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                    <SelectTrigger className="h-10 rounded-xl">
                                        <SelectValue placeholder="Pilih Bulan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filterOptions.months.map((month) => (
                                            <SelectItem key={month.value} value={month.value.toString()}>{month.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button onClick={applyFilter} className="flex-1 bg-orange-600 hover:bg-orange-700 rounded-xl h-10 font-semibold">
                                    <Filter className="mr-2 h-4 w-4" />
                                    Terapkan
                                </Button>
                                <Button variant="outline" onClick={resetFilter} className="h-10 w-10 rounded-xl p-0">
                                    <RefreshCw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Check-ins List ── */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 px-1">
                        <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Daftar Kehadiran</h2>
                    </div>
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-muted/30">
                                    <TableRow className="hover:bg-transparent border-b">
                                        <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Tanggal</TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Hari</TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Masuk</TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Keluar</TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold uppercase tracking-wider">Durasi</TableHead>
                                        <TableHead className="h-10 text-center text-[10px] font-bold uppercase tracking-wider">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {checkins.length > 0 ? (
                                        checkins.map((checkin) => (
                                            <TableRow key={checkin.id} className="hover:bg-muted/30 transition-colors border-b last:border-0">
                                                <TableCell className="py-3 font-semibold text-xs">
                                                    {checkin.date}
                                                </TableCell>
                                                <TableCell className={`py-3 text-xs font-bold ${getDayColor(checkin.day)}`}>
                                                    {checkin.day}
                                                </TableCell>
                                                <TableCell className="py-3 text-xs tabular-nums font-medium">
                                                    {checkin.check_in_time}
                                                </TableCell>
                                                <TableCell className="py-3 text-xs tabular-nums text-muted-foreground">
                                                    {checkin.check_out_time || '-'}
                                                </TableCell>
                                                <TableCell className="py-3 text-xs font-bold">
                                                    {checkin.duration ? (
                                                        <span className="flex items-center gap-1.5">
                                                            <Clock className="h-3 w-3 text-muted-foreground" />
                                                            {checkin.duration}
                                                        </span>
                                                    ) : '-'}
                                                </TableCell>
                                                <TableCell className="py-3 text-center">
                                                    {getStatusBadge(checkin.status)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="py-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                    <CalendarCheck className="h-10 w-10 opacity-10 mb-2" />
                                                    <p className="text-sm font-medium">Tidak ada riwayat check-in ditemukan</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
