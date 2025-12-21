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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';

import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, Code, Copy, Eye, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';

interface EmailTemplate {
    id: number;
    name: string;
    slug: string;
    subject: string;
    body: string;
    type: string;
    variables: string[];
}

interface PageProps {
    template: EmailTemplate;
    preview: {
        subject: string;
        body: string;
    };
    sampleData: Record<string, string>;
}

export default function EmailTemplatePreview() {
    const {
        template,
        preview = {},
        sampleData = {},
    } = usePage<PageProps>().props;
  
    const [customData, setCustomData] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState('preview');
    const [copied, setCopied] = useState(false);

    // Merge sample data with custom data
    const currentData = { ...sampleData, ...customData };

    // Parse template with current data
    const parseTemplate = (content: string, data: Record<string, string>) => {
        return content.replace(/\{(\w+)\}/g, (match, key) => {
            return data[key] || match;
        });
    };

      const parsedSubject = parseTemplate(preview.subject ?? '', currentData);
      const parsedBody = parseTemplate(preview.body ?? '', currentData);

    const handleCopyHTML = () => {
        navigator.clipboard.writeText(parsedBody).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handleInputChange = (key: string, value: string) => {
        setCustomData((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    return (
        <AppLayout>
            {/* <Head title={`Preview: ${template.name}`} /> */}

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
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
                                Template Preview
                            </h1>
                            <p className="text-muted-foreground">
                                {template.name} • Preview with sample data
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={route(
                                    'email-templates.edit',
                                    template.id,
                                )}
                            >
                                Edit Template
                            </Link>
                        </Button>
                        <Button onClick={handleCopyHTML}>
                            {copied ? (
                                <>
                                    <Check className="mr-2 h-4 w-4" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="mr-2 h-4 w-4" />
                                    Copy HTML
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Left Column - Preview */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle>Email Preview</CardTitle>
                                        <CardDescription>
                                            How the email will look when sent
                                        </CardDescription>
                                    </div>
                                    <Badge variant="outline">
                                        {template.type}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Tabs
                                    value={activeTab}
                                    onValueChange={setActiveTab}
                                >
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="preview">
                                            <Eye className="mr-2 h-4 w-4" />
                                            Visual Preview
                                        </TabsTrigger>
                                        <TabsTrigger value="html">
                                            <Code className="mr-2 h-4 w-4" />
                                            HTML Source
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent
                                        value="preview"
                                        className="mt-4 space-y-4"
                                    >
                                        {/* Email Header */}
                                        <div className="overflow-hidden rounded-lg border">
                                            <div className="border-b bg-gray-100 px-4 py-2">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="h-4 w-4 text-gray-500" />
                                                        <span className="text-sm font-medium">
                                                            Email Preview
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {new Date().toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Email Subject */}
                                            <div className="border-b px-4 py-3">
                                                <div className="text-sm text-gray-500">
                                                    Subject:
                                                </div>
                                                <div className="font-semibold">
                                                    {parsedSubject}
                                                </div>
                                            </div>

                                            {/* Email Body */}
                                            <div className="p-0">
                                                <div
                                                    className="prose max-w-none p-6"
                                                    dangerouslySetInnerHTML={{
                                                        __html: parsedBody,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <Alert>
                                            <AlertDescription className="text-sm">
                                                💡 This is a preview. Actual
                                                email may look different based
                                                on email client. Variables are
                                                highlighted in{' '}
                                                <span className="rounded bg-yellow-100 px-1">
                                                    yellow
                                                </span>
                                                .
                                            </AlertDescription>
                                        </Alert>
                                    </TabsContent>

                                    <TabsContent value="html" className="mt-4">
                                        <div className="space-y-2">
                                            <Label>HTML Source Code</Label>
                                            <Textarea
                                                value={parsedBody}
                                                readOnly
                                                className="min-h-[400px] font-mono text-sm"
                                            />
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Data Controls */}
                    <div className="space-y-6">
                        {/* Template Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Template Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <Label className="text-sm text-gray-500">
                                        Template Name
                                    </Label>
                                    <p className="font-medium">
                                        {template.name}
                                    </p>
                                </div>

                                <div>
                                    <Label className="text-sm text-gray-500">
                                        Slug
                                    </Label>
                                    <p className="rounded bg-gray-100 px-2 py-1 font-mono text-sm">
                                        {template.slug}
                                    </p>
                                </div>

                                <div>
                                    <Label className="text-sm text-gray-500">
                                        Original Subject
                                    </Label>
                                    <p className="text-sm">{preview.subject}</p>
                                </div>

                                <div>
                                    <Label className="text-sm text-gray-500">
                                        Available Variables
                                    </Label>
                                    <div className="mt-1 flex flex-wrap gap-1">
                                        {template.variables?.map(
                                            (variable: string) => (
                                                <Badge
                                                    key={variable}
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    {'{' + variable + '}'}
                                                </Badge>
                                            ),
                                        ) || (
                                            <span className="text-sm text-gray-500">
                                                No variables defined
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Custom Data Editor */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Customize Data
                                </CardTitle>
                                <CardDescription>
                                    Change variable values for preview
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {Object.entries(sampleData).map(
                                        ([key, value]) => (
                                            <div
                                                key={key}
                                                className="space-y-2"
                                            >
                                                <Label
                                                    htmlFor={`var-${key}`}
                                                    className="text-sm"
                                                >
                                                    <code className="rounded bg-gray-100 px-1">
                                                        {'{' + key + '}'}
                                                    </code>
                                                </Label>
                                                <Input
                                                    id={`var-${key}`}
                                                    value={
                                                        customData[key] !==
                                                        undefined
                                                            ? customData[key]
                                                            : value
                                                    }
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            key,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={value}
                                                />
                                            </div>
                                        ),
                                    )}

                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => setCustomData({})}
                                    >
                                        Reset to Sample Data
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Quick Actions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={`/admin/email-templates/${template.id}/edit`}
                                    >
                                        Edit This Template
                                    </Link>
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link href={route('email-templates.index')}>
                                        View All Templates
                                    </Link>
                                </Button>

                                <div className="border-t pt-4">
                                    <p className="mb-2 text-sm text-gray-600">
                                        Need to test with real email?
                                    </p>
                                    <Button className="w-full" asChild>
                                        <Link
                                            href={`/email-templates/${template.id}/edit`}
                                        >
                                            <Send className="mr-2 h-4 w-4" />
                                            Go to Test Email
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
