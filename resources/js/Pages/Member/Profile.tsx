// resources/js/Pages/Member/Profile.tsx
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    Camera,
    Loader2,
    Lock,
    Save,
    Trash2,
    User,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import MemberCard from './MemberCard'; // Import komponen MemberCard

export default function MemberProfile({ member, user }: any) {
    const [activeTab, setActiveTab] = useState('profile');
    const [uploading, setUploading] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form untuk profile
    const { data, setData, post, processing, errors, reset } = useForm({
        name: member.name || '',
        email: member.email || '',
        phone: member.phone || '',
        gender: member.gender || '',
        address: member.address || '',
    });

    // Form untuk password
    const passwordForm = useForm({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    // Handle submit profile
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);

        post('/member/profile', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Profile updated successfully');
                setUpdating(false);
            },
            onError: () => {
                toast.error('Failed to update profile');
                setUpdating(false);
            },
        });
    };

    // Handle upload photo
    const handlePhotoUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validasi file
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error('File size must be less than 2MB');
            return;
        }

        const formData = new FormData();
        formData.append('photo', file);

        setUploading(true);

        try {
            const response = await axios.post(
                '/member/profile/upload-photo',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            if (response.data.success) {
                // Reload page to show new photo
                router.reload();
                toast.success('Photo uploaded successfully');
            }
        } catch (error) {
            toast.error('Failed to upload photo');
        } finally {
            setUploading(false);
        }
    };

    // Handle delete photo
    const handleDeletePhoto = async () => {
        if (!confirm('Are you sure you want to delete your photo?')) return;

        try {
            const response = await axios.delete('/member/profile/delete-photo');

            if (response.data.success) {
                router.reload();
                toast.success('Photo deleted successfully');
            }
        } catch (error) {
            toast.error('Failed to delete photo');
        }
    };

    // Handle change password
    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        setChangingPassword(true);

        passwordForm.post('/member/profile/update-password', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Password changed successfully');
                passwordForm.reset();
                setChangingPassword(false);
            },
            onError: () => {
                toast.error('Failed to change password');
                setChangingPassword(false);
            },
        });
    };

    // Handle download card
    const handleDownloadCard = () => {
        window.open('/member/profile/download-card', '_blank');
    };

    return (
        <AppLayout title="My Profile" member={member}>
            <Head title="My Profile" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">My Profile</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage your personal information and settings
                    </p>
                </div>

                {/* Profile Summary Card */}
                <Card className="overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-20 w-20 border-4 border-white">
                                <AvatarImage src={member.photo_url} />
                                <AvatarFallback className="text-2xl">
                                    {member.name.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h2 className="text-2xl font-bold">
                                    {member.name}
                                </h2>
                                <p className="text-blue-100">
                                    Member since {member.join_date}
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    <span className="rounded-full bg-white/20 px-3 py-1 text-sm">
                                        {member.member_code}
                                    </span>
                                    <span
                                        className={`rounded-full px-3 py-1 text-sm ${
                                            member.status === 'active'
                                                ? 'bg-green-500'
                                                : 'bg-yellow-500'
                                        }`}
                                    >
                                        {member.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Main Content Tabs */}
                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="space-y-4"
                >
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="profile">Profile</TabsTrigger>
                        <TabsTrigger value="security">Security</TabsTrigger>
                        <TabsTrigger value="card">Member Card</TabsTrigger>
                    </TabsList>

                    {/* TAB 1: PROFILE */}
                    <TabsContent value="profile" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        {/* Name */}
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                Full Name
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
                                                disabled={processing}
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-red-500">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        {/* Email */}
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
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
                                                disabled={processing}
                                            />
                                            {errors.email && (
                                                <p className="text-sm text-red-500">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        {/* Phone */}
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">
                                                Phone Number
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
                                                disabled={processing}
                                            />
                                            {errors.phone && (
                                                <p className="text-sm text-red-500">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* Gender */}
                                        <div className="space-y-2">
                                            <Label>Gender</Label>
                                            <Select
                                                value={data.gender}
                                                onValueChange={(value) =>
                                                    setData('gender', value)
                                                }
                                                disabled={processing}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="laki-laki">
                                                        Male
                                                    </SelectItem>
                                                    <SelectItem value="perempuan">
                                                        Female
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.gender && (
                                                <p className="text-sm text-red-500">
                                                    {errors.gender}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Address</Label>
                                        <Textarea
                                            id="address"
                                            value={data.address}
                                            onChange={(e) =>
                                                setData(
                                                    'address',
                                                    e.target.value,
                                                )
                                            }
                                            disabled={processing}
                                            rows={3}
                                        />
                                        {errors.address && (
                                            <p className="text-sm text-red-500">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            disabled={processing || updating}
                                        >
                                            {updating ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="mr-2 h-4 w-4" />
                                                    Save Changes
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Photo Upload Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Camera className="h-5 w-5" />
                                    Profile Photo
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col items-center gap-4 sm:flex-row">
                                    <Avatar className="h-24 w-24 border-2">
                                        <AvatarImage src={member.photo_url} />
                                        <AvatarFallback className="text-3xl">
                                            {member.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-3">
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                                disabled={uploading}
                                            >
                                                {uploading ? (
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Camera className="mr-2 h-4 w-4" />
                                                )}
                                                Upload New Photo
                                            </Button>
                                            {member.photo && (
                                                <Button
                                                    variant="destructive"
                                                    onClick={handleDeletePhoto}
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </Button>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            JPG, JPEG or PNG. Max size 2MB.
                                        </p>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handlePhotoUpload}
                                            accept="image/jpeg,image/png,image/jpg"
                                            className="hidden"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* TAB 2: SECURITY */}
                    <TabsContent value="security">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Lock className="h-5 w-5" />
                                    Change Password
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleChangePassword}
                                    className="space-y-4"
                                >
                                    {/* Current Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="current_password">
                                            Current Password
                                        </Label>
                                        <Input
                                            id="current_password"
                                            type="password"
                                            value={
                                                passwordForm.data
                                                    .current_password
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'current_password',
                                                    e.target.value,
                                                )
                                            }
                                            disabled={changingPassword}
                                        />
                                        {passwordForm.errors
                                            .current_password && (
                                            <p className="text-sm text-red-500">
                                                {
                                                    passwordForm.errors
                                                        .current_password
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* New Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="new_password">
                                            New Password
                                        </Label>
                                        <Input
                                            id="new_password"
                                            type="password"
                                            value={
                                                passwordForm.data.new_password
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'new_password',
                                                    e.target.value,
                                                )
                                            }
                                            disabled={changingPassword}
                                        />
                                        {passwordForm.errors.new_password && (
                                            <p className="text-sm text-red-500">
                                                {
                                                    passwordForm.errors
                                                        .new_password
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* Confirm New Password */}
                                    <div className="space-y-2">
                                        <Label htmlFor="new_password_confirmation">
                                            Confirm New Password
                                        </Label>
                                        <Input
                                            id="new_password_confirmation"
                                            type="password"
                                            value={
                                                passwordForm.data
                                                    .new_password_confirmation
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'new_password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            disabled={changingPassword}
                                        />
                                    </div>

                                    {/* Password Requirements */}
                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            Password must be at least 8
                                            characters long and include a mix of
                                            letters, numbers, and symbols.
                                        </AlertDescription>
                                    </Alert>

                                    {/* Submit Button */}
                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            disabled={changingPassword}
                                        >
                                            {changingPassword ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Updating...
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="mr-2 h-4 w-4" />
                                                    Update Password
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* TAB 3: MEMBER CARD */}
                    <TabsContent value="card">
                        <MemberCard member={member} />
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
