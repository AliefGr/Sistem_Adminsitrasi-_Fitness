import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Edit, Eye, Plus, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
    plans: MembershipPlan[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Membership Plans',
        href: '/membership-plans',
    },
];

export default function MembershipPlansIndex({ plans }: Props) {
    
    const { user, hasPermission } = useAuth();
    const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(
        null,
    );
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const handleDelete = (plan: MembershipPlan) => {
        setSelectedPlan(plan);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        if (!selectedPlan) return;

        router.delete(`/membership-plans/${selectedPlan.id}`, {
            onSuccess: () => {
                toast.success('Membership plan deleted successfully');
                setShowDeleteModal(false);
                setSelectedPlan(null);
            },
            onError: () => {
                toast.error('Failed to delete plan');
            },
        });
    };

    const viewDetails = (plan: MembershipPlan) => {
        setSelectedPlan(plan);
        setShowDetailModal(true);
    };

    const getTypeColor = (type: string) => {
        const colors = {
            daily: 'bg-blue-100 text-blue-800',
            monthly: 'bg-green-100 text-green-800',
            quarterly: 'bg-purple-100 text-purple-800',
            yearly: 'bg-orange-100 text-orange-800',
        };
        return (
            colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'
        );
    };

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(price);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Membership Plans" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Membership Plans
                        </h1>
                        <p className="text-muted-foreground">
                            Manage your gym membership plans and pricing
                        </p>
                    </div>

                    {hasPermission('create membership_plans') && (
                        <Link href="/membership-plans/create">
                            <Button className="gap-2">
                                <Plus className="h-4 w-4" /> Add New Plan
                            </Button>
                        </Link>
                    )}
                </div>

                {/* Plans Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {plans.map((plan) => (
                        <Card
                            key={plan.id}
                            className={`transition-all hover:shadow-lg ${!plan.is_active ? 'opacity-60' : ''}`}
                        >
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <CardTitle>{plan.name}</CardTitle>
                                        <CardDescription className="flex items-center gap-2">
                                            <Badge
                                                className={getTypeColor(
                                                    plan.type,
                                                )}
                                            >
                                                {plan.type}
                                            </Badge>

                                            <span
                                                className={`flex items-center gap-1 ${plan.is_active ? 'text-green-600' : 'text-gray-500'}`}
                                            >
                                                {plan.is_active ? (
                                                    <ToggleRight className="h-4 w-4" />
                                                ) : (
                                                    <ToggleLeft className="h-4 w-4" />
                                                )}
                                                {plan.is_active
                                                    ? 'Active'
                                                    : 'Inactive'}
                                            </span>
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <div className="mb-4">
                                    <div className="text-3xl font-bold text-primary">
                                        {formatPrice(plan.price)}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {plan.duration_days} days access
                                    </p>
                                </div>

                                <p className="line-clamp-3 text-sm text-muted-foreground">
                                    {plan.features}
                                </p>
                            </CardContent>

                            <div className="flex justify-end gap-2 p-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => viewDetails(plan)}
                                    className="gap-1"
                                >
                                    <Eye className="h-3 w-3" /> View
                                </Button>

                                {hasPermission('edit membership_plans') && (
                                    <Link
                                        href={`/membership-plans/${plan.id}/edit`}
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-1"
                                        >
                                            <Edit className="h-3 w-3" /> Edit
                                        </Button>
                                    </Link>
                                )}

                                {hasPermission('delete membership_plans') && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDelete(plan)}
                                        className="gap-1"
                                    >
                                        <Trash2 className="h-3 w-3" /> Delete
                                    </Button>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Detail Modal */}
            <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{selectedPlan?.name}</DialogTitle>
                        <DialogDescription>Plan Details</DialogDescription>
                    </DialogHeader>

                    {selectedPlan && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Type
                                    </p>
                                    <p className="capitalize">
                                        {selectedPlan.type}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Price
                                    </p>
                                    <p className="font-semibold">
                                        {formatPrice(selectedPlan.price)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Duration
                                    </p>
                                    <p>{selectedPlan.duration_days} days</p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Status
                                    </p>
                                    <Badge>
                                        {selectedPlan.is_active
                                            ? 'Active'
                                            : 'Inactive'}
                                    </Badge>
                                </div>
                            </div>

                            <div>
                                <p className="mb-1 text-sm text-muted-foreground">
                                    Features
                                </p>
                                <p className="text-sm">
                                    {selectedPlan.features}
                                </p>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowDetailModal(false)}
                        >
                            Close
                        </Button>
                        {selectedPlan &&
                            hasPermission('edit membership_plans') && (
                                <Link
                                    href={`/membership-plans/${selectedPlan.id}/edit`}
                                >
                                    <Button>Edit</Button>
                                </Link>
                            )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Plan</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedPlan && (
                        <div className="rounded-md bg-muted p-4">
                            <p className="font-medium">{selectedPlan.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {formatPrice(selectedPlan.price)} •{' '}
                                {selectedPlan.duration_days} days
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowDeleteModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete Plan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
