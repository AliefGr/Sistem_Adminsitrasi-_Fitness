import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {route} from 'ziggy-js'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import SimpleEditor from './components/SimpleEditor';
import AppLayout from '@/layouts/app-layout';

export default function EmailTemplateCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        subject: '',
        body: '',
        type: 'custom',
        is_active: true,
        variables: [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('email-templates.store'));
    };

    const availableVariables = [
        { key: 'member_name', label: 'Member Name' },
        { key: 'member_code', label: 'Member Code' },
        { key: 'email', label: 'Email' },
        { key: 'password', label: 'Password' },
        { key: 'expiry_date', label: 'Expiry Date' },
        { key: 'days_left', label: 'Days Left' },
        { key: 'renewal_url', label: 'Renewal URL' },
        { key: 'login_url', label: 'Login URL' },
        { key: 'contact_phone', label: 'Contact Phone' },
        { key: 'amount', label: 'Amount' },
        { key: 'payment_method', label: 'Payment Method' },
        { key: 'payment_date', label: 'Payment Date' },
        { key: 'new_expiry_date', label: 'New Expiry Date' },
        { key: 'special_offer', label: 'Special Offer' },
        { key: 'year', label: 'Year' },
    ];

    const insertVariable = (variable: string) => {
        const textarea = document.getElementById(
            'email-body-editor',
        ) as HTMLTextAreaElement;
        if (textarea) {
            const start = textarea.selectionStart;
            const variableText = `{${variable}}`;
            const newBody =
                data.body.substring(0, start) +
                variableText +
                data.body.substring(start);
            setData('body', newBody);

            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(
                    start + variableText.length,
                    start + variableText.length,
                );
            }, 0);
        }
    };

    return (
        <AppLayout>
            <Head title="Create New Email Template" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('email-templates.index')}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Templates
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                Create New Template
                            </h1>
                            <p className="text-muted-foreground">
                                Design a new email template for automated
                                notifications
                            </p>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        form="create-template-form"
                        disabled={processing}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {processing ? 'Creating...' : 'Create Template'}
                    </Button>
                </div>

                <form
                    id="create-template-form"
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Left Column - Form */}
                        <div className="space-y-6 lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Template Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            Template Name *
                                        </Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="e.g., Welcome New Member"
                                            required
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-600">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="subject">
                                            Email Subject *
                                        </Label>
                                        <Input
                                            id="subject"
                                            value={data.subject}
                                            onChange={(e) =>
                                                setData(
                                                    'subject',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g., Welcome to FitPro Gym, {member_name}!"
                                            required
                                        />
                                        <p className="text-sm text-muted-foreground">
                                            Use variables in curly braces:{' '}
                                            {'{variable_name}'}
                                        </p>
                                        {errors.subject && (
                                            <p className="text-sm text-red-600">
                                                {errors.subject}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="type">
                                                Template Type
                                            </Label>
                                            <Select
                                                value={data.type}
                                                onValueChange={(value: any) =>
                                                    setData('type', value)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="system">
                                                        System
                                                    </SelectItem>
                                                    <SelectItem value="promotional">
                                                        Promotional
                                                    </SelectItem>
                                                    <SelectItem value="custom">
                                                        Custom
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) =>
                                                setData('is_active', checked)
                                            }
                                        />
                                        <Label
                                            htmlFor="is_active"
                                            className="cursor-pointer"
                                        >
                                            Template is active
                                        </Label>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Email Body Content</CardTitle>
                                    <CardDescription>
                                        Write your email content with HTML and
                                        variables
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <SimpleEditor
                                        value={data.body}
                                        onChange={(value) =>
                                            setData('body', value)
                                        }
                                        variables={availableVariables}
                                        onInsertVariable={insertVariable}
                                    />
                                    {errors.body && (
                                        <p className="mt-2 text-sm text-red-600">
                                            {errors.body}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Tips & Guidelines
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-sm">
                                            <strong>System Templates:</strong>{' '}
                                            Used for automated notifications
                                            (welcome, renewal, etc.)
                                        </AlertDescription>
                                    </Alert>

                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-sm">
                                            <strong>
                                                Promotional Templates:
                                            </strong>{' '}
                                            For marketing emails (birthday,
                                            promotions, etc.)
                                        </AlertDescription>
                                    </Alert>

                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-sm">
                                            <strong>Custom Templates:</strong>{' '}
                                            For one-time or special campaigns
                                        </AlertDescription>
                                    </Alert>

                                    <div className="space-y-2 text-sm text-muted-foreground">
                                        <p>
                                            💡 <strong>Best Practices:</strong>
                                        </p>
                                        <ul className="list-disc space-y-1 pl-4">
                                            <li>
                                                Keep subject under 60 characters
                                            </li>
                                            <li>Use responsive HTML design</li>
                                            <li>
                                                Test with sample data before
                                                using
                                            </li>
                                            <li>
                                                Add unsubscribe link for
                                                promotional emails
                                            </li>
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Sample Variables
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {availableVariables
                                            .slice(0, 8)
                                            .map((variable) => (
                                                <div
                                                    key={variable.key}
                                                    className="flex items-center justify-between rounded border p-2"
                                                >
                                                    <code className="rounded bg-gray-100 px-2 py-1 font-mono text-sm">
                                                        {'{' +
                                                            variable.key +
                                                            '}'}
                                                    </code>
                                                    <span className="text-sm text-muted-foreground">
                                                        {variable.label}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="mt-2 w-full"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                'email-templates.index',
                                            )}
                                        >
                                            View all variables
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
