// resources/js/pages/MembershipPlans/Edit.tsx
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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

interface MembershipPlan {
    id: string;
    name: string;
    type: string;
    price: number;
    duration_days: number;
    features: string;
    is_active: boolean;
}

interface Props {
    plan: MembershipPlan;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Membership Plans', href: '/membership-plans' },
    { title: 'Edit Plan', href: '#' },
];

export default function MembershipPlanEdit({ plan }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: plan.name || '',
        type: plan.type || 'monthly',
        price: plan.price?.toString() || '',
        duration_days: plan.duration_days?.toString() || '',
        features: plan.features || '',
        is_active: plan.is_active ?? true,
    });

    // Update form data when plan prop changes
    useEffect(() => {
        setData({
            name: plan.name,
            type: plan.type,
            price: plan.price.toString(),
            duration_days: plan.duration_days.toString(),
            features: plan.features,
            is_active: plan.is_active,
        });
    }, [plan]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        const submitData = {
            ...data,
            price: data.price ? parseFloat(data.price) : 0,
            duration_days: data.duration_days
                ? parseInt(data.duration_days)
                : 1,
            _method: 'put' as const, // Untuk Laravel method override
        };

        put(`/membership-plans/${plan.id}`, {
            data: submitData,
            onSuccess: () => {
                toast.success('Membership plan updated successfully!');
            },
            onError: () => {
                toast.error('Failed to update membership plan');
            },
        });
    };

    const planTypes = [
        { value: 'daily', label: 'Daily Pass' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'quarterly', label: '3 Months' },
        { value: 'yearly', label: 'Yearly' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Membership Plan" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Edit Membership Plan
                        </h1>
                        <p className="text-muted-foreground">
                            Update the membership plan details
                        </p>
                    </div>
                </div>

                <form onSubmit={submit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Plan Information</CardTitle>
                                    <CardDescription>
                                        Update the details of your membership
                                        plan
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Plan Name</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="e.g., Premium Monthly"
                                            className={
                                                errors.name
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-600">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="type">
                                                Plan Type
                                            </Label>
                                            <Select
                                                value={data.type}
                                                onValueChange={(value) =>
                                                    setData('type', value)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {planTypes.map((type) => (
                                                        <SelectItem
                                                            key={type.value}
                                                            value={type.value}
                                                        >
                                                            {type.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.type && (
                                                <p className="text-sm text-red-600">
                                                    {errors.type}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="duration">
                                                Duration (Days)
                                            </Label>
                                            <Input
                                                id="duration"
                                                type="number"
                                                value={data.duration_days}
                                                onChange={(e) =>
                                                    setData(
                                                        'duration_days',
                                                        e.target.value,
                                                    )
                                                }
                                                min="1"
                                                placeholder="30"
                                                className={
                                                    errors.duration_days
                                                        ? 'border-red-500'
                                                        : ''
                                                }
                                            />
                                            {errors.duration_days && (
                                                <p className="text-sm text-red-600">
                                                    {errors.duration_days}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="price">
                                            Price (IDR)
                                        </Label>
                                        <Input
                                            id="price"
                                            type="number"
                                            value={data.price}
                                            onChange={(e) =>
                                                setData('price', e.target.value)
                                            }
                                            placeholder="200000"
                                            min="0"
                                            step="1000"
                                            className={
                                                errors.price
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.price && (
                                            <p className="text-sm text-red-600">
                                                {errors.price}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="features">
                                            Features & Benefits
                                        </Label>
                                        <Textarea
                                            id="features"
                                            value={data.features}
                                            onChange={(e) =>
                                                setData(
                                                    'features',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="List the features and benefits of this plan..."
                                            rows={4}
                                            className={
                                                errors.features
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.features && (
                                            <p className="text-sm text-red-600">
                                                {errors.features}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Plan Status</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="is_active"
                                            className="cursor-pointer"
                                        >
                                            Active Plan
                                        </Label>
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) =>
                                                setData('is_active', checked)
                                            }
                                        />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Active plans will be available for new
                                        members
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={processing}
                                    >
                                        {processing
                                            ? 'Updating...'
                                            : 'Update Plan'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <a href="/membership-plans">Cancel</a>
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Current Plan Info */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Current Plan</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Created:
                                        </span>
                                        <span>
                                            {new Date(
                                                plan.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Last Updated:
                                        </span>
                                        <span>
                                            {new Date(
                                                plan.updated_at,
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Status:
                                        </span>
                                        <span
                                            className={`rounded-full px-2 py-1 text-xs ${
                                                plan.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {plan.is_active
                                                ? 'Active'
                                                : 'Inactive'}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
