import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Eye, History, Save, Send } from 'lucide-react';
import { useState } from 'react';

// Simple WYSIWYG Editor (kita pakai textarea dulu, nanti bisa upgrade ke TinyMCE)
// import SimpleEditor from './components/SimpleEditor';
import AppLayout from '@/layouts/app-layout';
import SimpleEditor from './components/SimpleEditor';

interface EmailTemplate {
    id: number;
    name: string;
    slug: string;
    subject: string;
    body: string;
    type: 'system' | 'promotional' | 'custom';
    variables: string[];
    is_active: boolean;
    is_system: boolean;
    created_at: string;
    updated_at: string;
    creator?: { name: string };
    versions?: Array<{
        id: number;
        version: number;
        subject: string;
        change_note: string;
        created_at: string;
        creator?: { name: string };
    }>;
}

interface PageProps {
    template: EmailTemplate;
    availableVariables: Array<{
        key: string;
        label: string;
        description: string;
    }>;
}

export default function EmailTemplateEdit() {
    const { template, availableVariables } = usePage<PageProps>().props;

    const { data, setData, put, processing, errors, recentlySuccessful } =
        useForm({
            name: template.name,
            subject: template.subject,
            body: template.body,
            type: template.type,
            is_active: template.is_active,
            variables: template.variables || [],
            change_note: '',
        });

    const [testEmail, setTestEmail] = useState('');
    const [isSendingTest, setIsSendingTest] = useState(false);
    const [testResult, setTestResult] = useState<{
        success?: boolean;
        message?: string;
    } | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/email-templates/${template.id}`, {
            preserveScroll: true,
        });
    };

    const handleSendTest = async () => {
        if (!testEmail) {
            setTestResult({
                success: false,
                message: 'Please enter test email address',
            });
            return;
        }

        setIsSendingTest(true);
        setTestResult(null);

        try {
            const response = await fetch(
                `/email-templates/${template.id}/send-test`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                    body: JSON.stringify({
                        test_email: testEmail,
                        sample_data: getSampleData(),
                    }),
                },
            );

            const result = await response.json();
            setTestResult({
                success: result.success,
                message:
                    result.message ||
                    (result.success
                        ? 'Test email sent successfully!'
                        : 'Failed to send test email'),
            });
        } catch (error) {
            setTestResult({
                success: false,
                message: 'Error sending test email',
            });
        } finally {
            setIsSendingTest(false);
        }
    };

    const getSampleData = () => {
        return {
            member_name: 'Budi Santoso',
            member_code: 'FIT2412001',
            email: testEmail || 'test@example.com',
            password: 'RandomPass123',
            expiry_date: new Date().toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            }),
            days_left: 7,
            renewal_url: window.location.origin + '/renew?member=FIT2412001',
            login_url: window.location.origin + '/login',
            contact_phone: '0812-3456-7890',
            amount: 'Rp 200,000',
            payment_method: 'Transfer Bank',
            payment_date: new Date().toLocaleDateString('id-ID'),
            new_expiry_date: new Date(
                Date.now() + 30 * 24 * 60 * 60 * 1000,
            ).toLocaleDateString('id-ID'),
            special_offer: 'Gratis 1 minggu ekstensi!',
            year: new Date().getFullYear(),
        };
    };

    const insertVariable = (variable: string) => {
        const textarea = document.getElementById(
            'body-editor',
        ) as HTMLTextAreaElement;
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const variableText = `{${variable}}`;

            const newBody =
                data.body.substring(0, start) +
                variableText +
                data.body.substring(end);
            setData('body', newBody);

            // Focus back and set cursor after inserted variable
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
            <Head title={`Edit: ${template.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/email-templates">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                Edit Template
                            </h1>
                            <p className="text-muted-foreground">
                                {template.name}{' '}
                                {template.is_system && '(System Template)'}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={`/email-templates/${template.id}/preview`}
                            >
                                <Eye className="mr-2 h-4 w-4" />
                                Preview
                            </Link>
                        </Button>
                        <Button
                            type="submit"
                            form="template-form"
                            disabled={processing}
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                {recentlySuccessful && (
                    <Alert className="border-green-200 bg-green-50">
                        <AlertDescription className="text-green-800">
                            ✅ Template updated successfully!
                        </AlertDescription>
                    </Alert>
                )}

                <form
                    id="template-form"
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Left Column - Form */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Basic Info Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Template Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {template.is_system && (
                                        <Alert>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                This is a system template. Only
                                                subject and body can be
                                                modified.
                                            </AlertDescription>
                                        </Alert>
                                    )}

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
                                            disabled={template.is_system}
                                            placeholder="e.g., Welcome New Member"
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

                                    {!template.is_system && (
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="type">
                                                    Template Type
                                                </Label>
                                                <Select
                                                    value={data.type}
                                                    onValueChange={(
                                                        value: any,
                                                    ) => setData('type', value)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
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

                                            <div className="space-y-2">
                                                <Label htmlFor="change_note">
                                                    Change Note (Optional)
                                                </Label>
                                                <Input
                                                    id="change_note"
                                                    value={data.change_note}
                                                    onChange={(e) =>
                                                        setData(
                                                            'change_note',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Brief description of changes"
                                                />
                                            </div>
                                        </div>
                                    )}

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

                            {/* Email Body Editor Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Email Body Content</CardTitle>
                                    <CardDescription>
                                        Write your email content with HTML and
                                        variables
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <SimpleEditor
                                            value={data.body}
                                            onChange={(value) =>
                                                setData('body', value)
                                            }
                                            variables={availableVariables}
                                            onInsertVariable={insertVariable}
                                        />
                                        {errors.body && (
                                            <p className="text-sm text-red-600">
                                                {errors.body}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-6">
                            {/* Variables Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Available Variables
                                    </CardTitle>
                                    <CardDescription>
                                        Click to insert into subject or body
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {availableVariables.map(
                                            (variable, index) => (
                                                <Button
                                                    // key={variable.key}
                                                    key={`${variable.key}-${index}`}
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-auto w-full justify-start py-2 text-left"
                                                    onClick={() =>
                                                        insertVariable(
                                                            variable.key,
                                                        )
                                                    }
                                                >
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <code className="rounded bg-gray-100 px-1 font-mono text-xs">
                                                                {'{' +
                                                                    variable.key +
                                                                    '}'}
                                                            </code>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs"
                                                            >
                                                                {variable.label}
                                                            </Badge>
                                                        </div>
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            {
                                                                variable.description
                                                            }
                                                        </p>
                                                    </div>
                                                </Button>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Test Email Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Test Email
                                    </CardTitle>
                                    <CardDescription>
                                        Send test email to verify template
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="test_email">
                                            Test Email Address
                                        </Label>
                                        <Input
                                            id="test_email"
                                            type="email"
                                            value={testEmail}
                                            onChange={(e) =>
                                                setTestEmail(e.target.value)
                                            }
                                            placeholder="your-email@example.com"
                                        />
                                    </div>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full"
                                        onClick={handleSendTest}
                                        disabled={isSendingTest || !testEmail}
                                    >
                                        <Send className="mr-2 h-4 w-4" />
                                        {isSendingTest
                                            ? 'Sending...'
                                            : 'Send Test Email'}
                                    </Button>

                                    {testResult && (
                                        <Alert
                                            className={
                                                testResult.success
                                                    ? 'border-green-200 bg-green-50'
                                                    : 'border-red-200 bg-red-50'
                                            }
                                        >
                                            <AlertDescription
                                                className={
                                                    testResult.success
                                                        ? 'text-green-800'
                                                        : 'text-red-800'
                                                }
                                            >
                                                {testResult.message}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Version History Card */}
                            {template.versions &&
                                template.versions.length > 0 && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">
                                                Version History
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="max-h-64 space-y-3 overflow-y-auto">
                                                {template.versions
                                                    .slice(0, 5)
                                                    .map((version) => (
                                                        <div
                                                            key={version.id}
                                                            className="rounded border p-3"
                                                        >
                                                            <div className="flex items-start justify-between">
                                                                <div>
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="mb-1"
                                                                    >
                                                                        v
                                                                        {
                                                                            version.version
                                                                        }
                                                                    </Badge>
                                                                    <p className="text-sm font-medium">
                                                                        {
                                                                            version.subject
                                                                        }
                                                                    </p>
                                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                                        {
                                                                            version.change_note
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {new Date(
                                                                        version.created_at,
                                                                    ).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                            {version.creator && (
                                                                <p className="mt-2 text-xs text-muted-foreground">
                                                                    By:{' '}
                                                                    {
                                                                        version
                                                                            .creator
                                                                            .name
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="mt-3 w-full"
                                            >
                                                <History className="mr-2 h-4 w-4" />
                                                View All Versions
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
