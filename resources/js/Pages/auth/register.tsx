import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthLayout from '@/layouts/auth-layout';

export default function Register() {
    return (
        <AuthLayout
            title="Registration Disabled"
            description="Public registration is disabled on this system."
        >
            <Head title="Register Disabled" />
            <div className="flex flex-col gap-6 text-center">
                <p className="text-sm text-muted-foreground">
                    Gym member registration is managed internally by admins/staff.
                </p>
                <Link
                    href="/login"
                    className="text-[#ff6b00] font-bold hover:underline text-sm"
                >
                    Return to Login
                </Link>
            </div>
        </AuthLayout>
    );
}
