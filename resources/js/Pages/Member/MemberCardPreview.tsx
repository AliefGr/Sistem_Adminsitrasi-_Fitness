import { QrCode } from 'lucide-react';

export default function MemberCardPreview({ member }) {
    return (
        <div className="space-y-4">
            {/* Front Card */}
            <div className="relative aspect-[1.586/1] w-full overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 shadow-2xl">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute inset-0 p-5 text-white">
                    <div className="flex h-full flex-col justify-between">
                        <div className="text-right">
                            <h3 className="text-xl font-bold tracking-wider uppercase">
                                {member.name}
                            </h3>
                            <p className="text-sm opacity-80">Member Card</p>
                        </div>

                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-xs opacity-70">
                                    Member Since
                                </p>
                                <p className="font-bold">{member.join_date}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs opacity-70">Code</p>
                                <p className="font-mono font-bold">
                                    {member.member_code}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Back Card */}
            <div className="relative aspect-[1.586/1] w-full overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute inset-0 p-5 text-white">
                    <div className="flex h-full flex-col justify-between">
                        <div className="text-right">
                            <h3 className="text-xl font-bold text-yellow-400">
                                {member.name}
                            </h3>
                            <p className="text-sm opacity-80">
                                Scan for check-in
                            </p>
                        </div>

                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-xs opacity-70">
                                    Valid Until
                                </p>
                                <p className="font-bold text-yellow-400">
                                    {member.membership_expiry || 'Lifetime'}
                                </p>
                            </div>
                            <div className="h-16 w-16 rounded-lg bg-white p-1">
                                <QrCode className="h-full w-full text-gray-800" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
