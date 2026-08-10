// resources/js/pages/Members/Create.tsx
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft, Camera, CreditCard, User } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface MembershipPlan {
    id: string;
    name: string;
    type: string;
    price: number;
    duration_days: number;
}

interface Trainer {
    id: string;
    name: string;
    email: string;
}

interface Props {
    membershipPlans: MembershipPlan[];
    trainers: Trainer[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Members', href: '/members' },
    { title: 'Add Member', href: '#' },
];

export default function MemberCreate({ membershipPlans, trainers }: Props) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        // birth_date: '',
        gender: 'laki-laki',
        address: '',
        membership_plan_id: '',
        // trainer_id: '',
        member_type: 'umum',
        photo: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post('/members', {
            onSuccess: () => {
                toast.success('Member registered successfully!');
                reset();
                setPhotoPreview(null);
            },
            onError: () => {
                toast.error(
                    'Failed to register member. Please check the form.',
                );
            },
        });
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('photo', file);

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setPhotoPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removePhoto = () => {
        setData('photo', null);
        setPhotoPreview(null);
    };

    const selectedPlan = membershipPlans.find(
        (plan) => plan.id === data.membership_plan_id,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add New Member" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <a href="/members">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Members
                            </a>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Add New Member
                            </h1>
                            <p className="text-muted-foreground">
                                Register a new gym member
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Left Column - Personal Information */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Personal Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Personal Information
                                    </CardTitle>
                                    <CardDescription>
                                        Enter the member's personal details
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                Full Name *
                                            </Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter full name"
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

                                        <div className="space-y-2">
                                            <Label htmlFor="email">
                                                Email Address *
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="email@example.com"
                                                className={
                                                    errors.email
                                                        ? 'border-red-500'
                                                        : ''
                                                }
                                            />
                                            {errors.email && (
                                                <p className="text-sm text-red-600">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">
                                                Phone Number *
                                            </Label>
                                            <Input
                                                id="phone"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="081234567890"
                                                className={
                                                    errors.phone
                                                        ? 'border-red-500'
                                                        : ''
                                                }
                                            />
                                            {errors.phone && (
                                                <p className="text-sm text-red-600">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* <div className="space-y-2">
                                            <Label htmlFor="birth_date">
                                                Birth Date *
                                            </Label>
                                            <Input
                                                id="birth_date"
                                                type="date"
                                                value={data.birth_date}
                                                onChange={(e) =>
                                                    setData(
                                                        'birth_date',
                                                        e.target.value,
                                                    )
                                                }
                                                className={
                                                    errors.birth_date
                                                        ? 'border-red-500'
                                                        : ''
                                                }
                                            />
                                            {errors.birth_date && (
                                                <p className="text-sm text-red-600">
                                                    {errors.birth_date}
                                                </p>
                                            )}
                                        </div> */}
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Gender *</Label>
                                        <RadioGroup
                                            value={data.gender}
                                            onValueChange={(value) =>
                                                setData('gender', value)
                                            }
                                            className="flex gap-4"
                                        >
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem
                                                    value="laki-laki"
                                                    id="laki-laki"
                                                />
                                                <Label
                                                    htmlFor="laki-laki"
                                                    className="cursor-pointer"
                                                >
                                                    laki-laki
                                                </Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem
                                                    value="perempuan"
                                                    id="perempuan"
                                                />
                                                <Label
                                                    htmlFor="perempuan"
                                                    className="cursor-pointer"
                                                >
                                                    perempuan
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                        {errors.gender && (
                                            <p className="text-sm text-red-600">
                                                {errors.gender}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address">
                                            Address *
                                        </Label>
                                        <Textarea
                                            id="address"
                                            value={data.address}
                                            onChange={(e) =>
                                                setData(
                                                    'address',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter complete address"
                                            rows={3}
                                            className={
                                                errors.address
                                                    ? 'border-red-500'
                                                    : ''
                                            }
                                        />
                                        {errors.address && (
                                            <p className="text-sm text-red-600">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Membership Details */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Membership Details
                                    </CardTitle>
                                    <CardDescription>
                                        Select membership plan and additional
                                        options
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="member_type">
                                            Member Type *
                                        </Label>
                                        <Select
                                            value={data.member_type}
                                            onValueChange={(value) =>
                                                setData('member_type', value)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="umum">
                                                    Umum
                                                </SelectItem>
                                                <SelectItem value="pelajar">
                                                    Pelajar / Mahasiswa
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.member_type && (
                                            <p className="text-sm text-red-600">
                                                {errors.member_type}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="membership_plan_id">
                                            Membership Plan *
                                        </Label>
                                        <Select
                                            value={data.membership_plan_id}
                                            onValueChange={(value) =>
                                                setData(
                                                    'membership_plan_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a membership plan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {membershipPlans.map((plan) => (
                                                    <SelectItem
                                                        key={plan.id}
                                                        value={plan.id}
                                                    >
                                                        {plan.name} - Rp{' '}
                                                         {Number(plan.price).toLocaleString('id-ID')}{' '}
                                                        ({plan.duration_days}{' '}
                                                        days)
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.membership_plan_id && (
                                            <p className="text-sm text-red-600">
                                                {errors.membership_plan_id}
                                            </p>
                                        )}
                                    </div>

                                    {selectedPlan && (
                                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                            <h4 className="mb-2 font-semibold text-blue-800">
                                                Selected Plan Details
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <span className="text-blue-600">
                                                        Plan:
                                                    </span>
                                                    <p className="font-medium">
                                                        {selectedPlan.name}
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-blue-600">
                                                        Duration:
                                                    </span>
                                                    <p className="font-medium">
                                                        {
                                                            selectedPlan.duration_days
                                                        }{' '}
                                                        days
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-blue-600">
                                                        Price:
                                                    </span>
                                                    <p className="font-medium">
                                                        Rp{' '}
                                                        {Number(selectedPlan.price).toLocaleString('id-ID')}
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-blue-600">
                                                        Expiry:
                                                    </span>
                                                    <p className="font-medium">
                                                        {new Date(
                                                            Date.now() +
                                                                selectedPlan.duration_days *
                                                                    24 *
                                                                    60 *
                                                                    60 *
                                                                    1000,
                                                        ).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* <div className="space-y-2">
                                        <Label htmlFor="trainer_id">
                                            Personal Trainer (Optional)
                                        </Label>
                                        <Select
                                            value={data.trainer_id}
                                            onValueChange={(value) =>
                                                setData('trainer_id', value)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a trainer" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">
                                                    No Trainer
                                                </SelectItem>
                                                {trainers.map((trainer) => (
                                                    <SelectItem
                                                        key={trainer.id}
                                                        value={trainer.id}
                                                    >
                                                        {trainer.name} (
                                                        {trainer.email})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.trainer_id && (
                                            <p className="text-sm text-red-600">
                                                {errors.trainer_id}
                                            </p>
                                        )}
                                    </div> */}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Photo & Actions */}
                        <div className="space-y-6">
                            {/* Photo Upload */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Camera className="h-5 w-5" />
                                        Member Photo
                                    </CardTitle>
                                    <CardDescription>
                                        Upload a photo for member card
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-col items-center gap-4">
                                        {photoPreview ? (
                                            <div className="relative">
                                                <img
                                                    src={photoPreview}
                                                    alt="Preview"
                                                    className="h-40 w-32 rounded-lg border-2 border-gray-300 object-cover"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                                                    onClick={removePhoto}
                                                >
                                                    ×
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex h-40 w-32 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
                                                <div className="text-center">
                                                    <Camera className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                    <p className="text-xs text-gray-500">
                                                        No Photo
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="w-full space-y-2">
                                            <Input
                                                id="photo"
                                                type="file"
                                                accept="image/*"
                                                onChange={handlePhotoChange}
                                                className="hidden"
                                            />
                                            <Label
                                                htmlFor="photo"
                                                className="block w-full cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-center text-sm hover:bg-gray-50"
                                            >
                                                Choose Photo
                                            </Label>
                                            <p className="text-center text-xs text-muted-foreground">
                                                JPG, PNG, max 2MB
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Registration Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={processing}
                                        size="lg"
                                    >
                                        {processing
                                            ? 'Registering Member...'
                                            : 'Register Member'}
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <a href="/members">Cancel</a>
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Registration Summary */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>What happens next?</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm">
                                    <div className="flex items-start gap-2">
                                        <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-xs text-green-600">
                                            1
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Member Registration
                                            </p>
                                            <p className="text-muted-foreground">
                                                Member data will be saved
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs text-blue-600">
                                            2
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Card Generation
                                            </p>
                                            <p className="text-muted-foreground">
                                                Member card & QR code will be
                                                generated
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-xs text-purple-600">
                                            3
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Ready to Print
                                            </p>
                                            <p className="text-muted-foreground">
                                                You can print the member card
                                                immediately
                                            </p>
                                        </div>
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
