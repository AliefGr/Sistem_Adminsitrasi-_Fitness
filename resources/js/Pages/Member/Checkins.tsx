import { Button } from '@/components/ui/button';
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
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilter = () => {
        setSelectedYear(new Date().getFullYear().toString());
        setSelectedMonth('all');
        router.get(
            '/member/checkins',
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    // Warna hari — menggunakan dark-safe classes
    const getDayBadge = (day: string) => {
        const map: Record<string, string> = {
            Senin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
            Selasa: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
            Rabu: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
            Kamis: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
            Jumat: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
            Sabtu: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
            Minggu: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
        };
        return (
            <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${map[day] || 'bg-muted text-muted-foreground'}`}
            >
                {day}
            </span>
        );
    };

    // Summary cards
    const statCards = [
        {
            label: 'Total Check-in',
            value: summary.total_checkins,
            icon: CalendarCheck,
            accent: '#0ea5e9',
            accentClass: 'text-sky-500',
            accentBg: 'bg-sky-100 dark:bg-sky-900/40',
        },
        {
            label: 'Bulan Ini',
            value: summary.checkins_this_month,
            icon: Activity,
            accent: '#10b981',
            accentClass: 'text-emerald-500',
            accentBg: 'bg-emerald-100 dark:bg-emerald-900/40',
        },
        {
            label: 'Tahun Ini',
            value: summary.checkins_this_year ?? '-',
            icon: TrendingUp,
            accent: '#f97316',
            accentClass: 'text-orange-500',
            accentBg: 'bg-orange-100 dark:bg-orange-900/40',
        },
        {
            label: 'Check-in Terakhir',
            value: summary.last_checkin || '-',
            icon: Calendar,
            accent: '#8b5cf6',
            accentClass: 'text-violet-500',
            accentBg: 'bg-violet-100 dark:bg-violet-900/40',
        },
    ];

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
                        Pantau kehadiran latihan Anda secara berkala.
                    </p>
                </div>

                {/* ── Summary Stats ── */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => (
                        <div
                            key={card.label}
                            className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm"
                        >
                            <div
                                className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl"
                                style={{ backgroundColor: card.accent }}
                            />
                            <div className="flex items-start justify-between">
                                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    {card.label}
                                </p>
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accentBg}`}
                                >
                                    <card.icon
                                        className={`h-4 w-4 ${card.accentClass}`}
                                    />
                                </span>
                            </div>
                            <p className="text-xl leading-none font-bold tabular-nums">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* ── Filters ── */}
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm font-semibold">Filter Data</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {/* Tahun */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Tahun
                            </label>
                            <Select
                                value={selectedYear}
                                onValueChange={setSelectedYear}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue placeholder="Pilih Tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    {filterOptions.years.map((year: any) => (
                                        <SelectItem
                                            key={year}
                                            value={year.toString()}
                                        >
                                            {year}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Bulan */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Bulan
                            </label>
                            <Select
                                value={selectedMonth}
                                onValueChange={setSelectedMonth}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue placeholder="Pilih Bulan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {filterOptions.months.map((month: any) => (
                                        <SelectItem
                                            key={month.value}
                                            value={month.value.toString()}
                                        >
                                            {month.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Actions */}
                        <div className="flex items-end gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetFilter}
                                className="h-9 flex-1 text-xs"
                            >
                                <RefreshCw className="mr-1.5 h-3 w-3" /> Reset
                            </Button>
                            <Button
                                size="sm"
                                onClick={applyFilter}
                                className="h-9 flex-1 bg-orange-600 text-xs hover:bg-orange-700"
                            >
                                <Filter className="mr-1.5 h-3 w-3" /> Terapkan
                            </Button>
                        </div>
                    </div>
                </div>

                {/* ── Chart ── */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                            Tren Kehadiran (6 Bulan Terakhir)
                        </h2>
                    </div>
                    <div className="rounded-2xl border bg-card p-6 shadow-sm">
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{
                                        top: 10,
                                        right: 10,
                                        left: -20,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="currentColor"
                                        strokeOpacity={0.1}
                                    />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: 'currentColor',
                                            fontSize: 11,
                                            opacity: 0.5,
                                        }}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: 'currentColor',
                                            fontSize: 11,
                                            opacity: 0.5,
                                        }}
                                    />
                                    <Tooltip
                                        cursor={{
                                            fill: 'currentColor',
                                            fillOpacity: 0.05,
                                        }}
                                        contentStyle={{
                                            borderRadius: '12px',
                                            border: '1px solid hsl(var(--border))',
                                            background: 'hsl(var(--card))',
                                            color: 'hsl(var(--foreground))',
                                            boxShadow:
                                                '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                            fontSize: '12px',
                                        }}
                                        labelStyle={{ fontWeight: 700 }}
                                    />
                                    <Bar
                                        dataKey="count"
                                        fill="#f97316"
                                        radius={[6, 6, 0, 0]}
                                        name="Check-ins"
                                        barSize={28}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* ── Daftar Kehadiran ── */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                                Daftar Kehadiran
                            </h2>
                        </div>
                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                            {checkins.total} sesi
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-b bg-muted/30 hover:bg-transparent">
                                        <TableHead className="h-10 text-center text-[10px] font-bold tracking-wider uppercase">
                                            No
                                        </TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold tracking-wider uppercase">
                                            Tanggal
                                        </TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold tracking-wider uppercase">
                                            Hari
                                        </TableHead>
                                        <TableHead className="h-10 text-[10px] font-bold tracking-wider uppercase">
                                            Jam Check-in
                                        </TableHead>
                                        <TableHead className="h-10 text-center text-[10px] font-bold tracking-wider uppercase">
                                            Keterangan
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {checkins.data.length > 0 ? (
                                        checkins.data.map(
                                            (checkin: any, index: number) => (
                                                <TableRow
                                                    key={checkin.id}
                                                    className="border-b transition-colors last:border-0 hover:bg-muted/30"
                                                >
                                                    {/* No */}
                                                    <TableCell className="py-3 text-center">
                                                        <div className="text-xs font-semibold">
                                                            {(checkins.from ||
                                                                0) + index}
                                                        </div>
                                                    </TableCell>

                                                    {/* Tanggal */}
                                                    <TableCell className="py-3">
                                                        <div className="text-xs font-semibold">
                                                            {checkin.date}
                                                        </div>
                                                    </TableCell>

                                                    {/* Hari */}
                                                    <TableCell className="py-3">
                                                        {getDayBadge(
                                                            checkin.day,
                                                        )}
                                                    </TableCell>

                                                    {/* Jam Check-in */}
                                                    <TableCell className="py-3">
                                                        <div className="flex items-center gap-2">
                                                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                                                                <CalendarCheck className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                                                            </span>
                                                            <span className="text-xs font-bold tabular-nums">
                                                                {
                                                                    checkin.check_in_time
                                                                }
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Keterangan / urutan */}
                                                    <TableCell className="py-3 text-center">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:ring-emerald-800">
                                                            ✓ Hadir
                                                        </span>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="py-14 text-center"
                                            >
                                                <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                    <CalendarCheck className="mb-3 h-10 w-10 opacity-10" />
                                                    <p className="text-sm font-semibold">
                                                        Tidak ada riwayat
                                                        check-in
                                                    </p>
                                                    <p className="mt-1 text-xs">
                                                        Mulai latihan untuk
                                                        mencatat kehadiran Anda.
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {checkins.links && checkins.links.length > 3 && (
                        <div className="flex items-center justify-between rounded-b-2xl border-x border-t border-b bg-card px-6 py-4 shadow-sm">
                            <p className="text-xs font-medium text-muted-foreground">
                                Menampilkan{' '}
                                <span className="text-foreground">
                                    {checkins.from || 0}
                                </span>{' '}
                                -{' '}
                                <span className="text-foreground">
                                    {checkins.to || 0}
                                </span>{' '}
                                dari{' '}
                                <span className="text-foreground">
                                    {checkins.total}
                                </span>{' '}
                                sesi
                            </p>
                            <div className="flex gap-1">
                                {checkins.links.map((link: any, i: number) => (
                                    <Button
                                        key={i}
                                        variant={
                                            link.active ? 'default' : 'outline'
                                        }
                                        size="sm"
                                        onClick={() =>
                                            link.url && router.get(link.url)
                                        }
                                        disabled={!link.url}
                                        className={`h-8 min-w-[32px] px-2 text-[11px] ${link.active ? 'bg-orange-600 text-white hover:bg-orange-700' : ''}`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
