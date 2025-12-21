import { Head, Link, usePage } from '@inertiajs/react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Search,
    Mail,
    Edit,
    Eye,
    Send,
    Plus,
    Filter,
    Download,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { route } from 'ziggy-js';

interface EmailTemplate {
    id: number;
    name: string;
    slug: string;
    subject: string;
    type: 'system' | 'promotional' | 'custom';
    is_active: boolean;
    is_system: boolean;
    created_at: string;
    updated_at: string;
    creator?: {
        name: string;
    };
}

interface PageProps {
    templates: EmailTemplate[];
    filters: any;
    availableVariables: Array<{
        key: string;
        label: string;
        description: string;
    }>;
}

export default function EmailTemplatesIndex() {
    const { templates, availableVariables } = usePage<PageProps>().props;
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [activeFilter, setActiveFilter] = useState('all');

    // Filter templates
    const filteredTemplates = templates.filter((template) => {
        const matchesSearch =
            template.name.toLowerCase().includes(search.toLowerCase()) ||
            template.subject.toLowerCase().includes(search.toLowerCase());
        const matchesType =
            typeFilter === 'all' || template.type === typeFilter;
        const matchesActive =
            activeFilter === 'all' ||
            (activeFilter === 'active' && template.is_active) ||
            (activeFilter === 'inactive' && !template.is_active);

        return matchesSearch && matchesType && matchesActive;
    });

    const getTypeBadge = (type: string) => {
        const variants = {
            system: { label: 'System', className: 'bg-blue-100 text-blue-800' },
            promotional: {
                label: 'Promo',
                className: 'bg-green-100 text-green-800',
            },
            custom: {
                label: 'Custom',
                className: 'bg-purple-100 text-purple-800',
            },
        };

        const variant =
            variants[type as keyof typeof variants] || variants.custom;
        return <Badge className={variant.className}>{variant.label}</Badge>;
    };

    const getStatusBadge = (isActive: boolean) => {
        return isActive ? (
            <Badge className="bg-green-100 text-green-800">Active</Badge>
        ) : (
            <Badge variant="outline">Inactive</Badge>
        );
    };

    return (
        <AppLayout>
            <Head title="Email Templates Management" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Email Templates
                        </h1>
                        <p className="text-muted-foreground">
                            Manage email templates for automated notifications
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route('email-templates.create')}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Template
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Filters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-4 md:flex-row">
                            {/* Search */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                    <Input
                                        placeholder="Search templates..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            {/* Type Filter */}
                            <div className="w-full md:w-48">
                                <select
                                    value={typeFilter}
                                    onChange={(e) =>
                                        setTypeFilter(e.target.value)
                                    }
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="all">All Types</option>
                                    <option value="system">System</option>
                                    <option value="promotional">
                                        Promotional
                                    </option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>

                            {/* Status Filter */}
                            <div className="w-full md:w-48">
                                <select
                                    value={activeFilter}
                                    onChange={(e) =>
                                        setActiveFilter(e.target.value)
                                    }
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active Only</option>
                                    <option value="inactive">
                                        Inactive Only
                                    </option>
                                </select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Templates Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Templates ({filteredTemplates.length})
                        </CardTitle>
                        <CardDescription>
                            All email templates in the system. System templates
                            cannot be deleted.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Last Updated</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTemplates.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No templates found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredTemplates.map((template) => (
                                        <TableRow key={template.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-gray-400" />
                                                    {template.name}
                                                    {template.is_system && (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs"
                                                        >
                                                            System
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="max-w-xs truncate">
                                                {template.subject}
                                            </TableCell>
                                            <TableCell>
                                                {getTypeBadge(template.type)}
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(
                                                    template.is_active,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {new Date(
                                                    template.updated_at,
                                                ).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={`/email-templates/${template.id}/preview`}
                                                        >
                                                            <Eye className="mr-1 h-4 w-4" />
                                                            Preview
                                                        </Link>
                                                    </Button>

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={route(
                                                                'email-templates.edit',
                                                                template.id,
                                                            )}
                                                        >
                                                            <Edit className="mr-1 h-4 w-4" />
                                                            Edit
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Variables Helper */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">
                            Available Variables
                        </CardTitle>
                        <CardDescription>
                            Use these variables in your templates with curly
                            braces: {'{variable_name}'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {availableVariables.map((variable) => (
                                <div
                                    key={variable.key}
                                    className="space-y-2 rounded-lg border p-4"
                                >
                                    <div className="flex items-center gap-2">
                                        <code className="rounded bg-gray-100 px-2 py-1 font-mono text-sm">
                                            {'{' + variable.key + '}'}
                                        </code>
                                        <Badge
                                            variant="outline"
                                            className="text-xs"
                                        >
                                            {variable.label}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {variable.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}