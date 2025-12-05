// resources/js/pages/MembershipPlans/Create.tsx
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
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Membership Plans', href: '/membership-plans' },
    { title: 'Create Plan', href: '#' },
];

export default function MembershipPlanCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        type: 'monthly',
        price: '' as string | number, // ← FIX: biar bisa string atau number
        duration_days: '' as string | number, // ← FIX: biar bisa string atau number
        features: '',
        is_active: true,
    });

    // FIX: Handle number input properly
    const handleNumberChange = (
        field: 'price' | 'duration_days',
        value: string,
    ) => {
        // Jika input kosong, set empty string
        if (value === '') {
            setData(field, '');
            return;
        }

        // Convert ke number, jika valid
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue >= 0) {
            setData(field, numValue);
        }
    };

    // FIX: Get display value (jika number, convert ke string)
    const getDisplayValue = (value: string | number): string => {
        return value === '' ? '' : value.toString();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        // FIX: Convert ke number sebelum submit
        const submitData = {
            ...data,
            price: data.price === '' ? 0 : Number(data.price),
            duration_days:
                data.duration_days === '' ? 1 : Number(data.duration_days),
        };

        post('/membership-plans', {
            data: submitData,
            onSuccess: () => {
                toast.success('Membership plan created successfully!');
            },
            onError: () => {
                toast.error('Failed to create membership plan');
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
            <Head title="Create Membership Plan" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Create Membership Plan
                        </h1>
                        <p className="text-muted-foreground">
                            Add a new membership plan to your gym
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
                                        Enter the details of your membership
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
                                                value={getDisplayValue(
                                                    data.duration_days,
                                                )} // ← FIX: Pakai display value
                                                onChange={(e) =>
                                                    handleNumberChange(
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
                                            value={getDisplayValue(data.price)} // ← FIX: Pakai display value
                                            onChange={(e) =>
                                                handleNumberChange(
                                                    'price',
                                                    e.target.value,
                                                )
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
                                            ? 'Creating...'
                                            : 'Create Plan'}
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
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
