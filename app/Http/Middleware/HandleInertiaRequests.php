<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user() ?  [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'roles' => $request->user()->getRoleNames(),
                    'permissions' => $request->user()->getAllPermissions()->pluck('name'),
                    'member' => $request->user()->member ? [
                        'photo_url' => $request->user()->member->photo_url,
                        'member_code' => $request->user()->member->member_code
                    ] : null
                ] : null,
            ],
             'flash' => [
                'message' => fn () => $request->session()->get('message'),
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
                'info'    => fn () => $request->session()->get('info'),
                'renewal_success' => fn () => $request->session()->get('renewal_success'),
                'renewal_error' => fn () => $request->session()->get('renewal_error'),
                'invoice_data' => fn () => $request->session()->get('invoice_data'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',

             // Daily Visitor
                    'receipt_number' => $request->session()->get('receipt_number'),
                    'visitor_name' => $request->session()->get('visitor_name'),
                    'price_formatted' => $request->session()->get('price_formatted'),
                    'visitor_type' => $request->session()->get('visitor_type'),
                    'amount' => $request->session()->get('amount'),
                    
                    // Scan Member
                    'scan_success' => $request->session()->get('scan_success'),
                    'scan_error' => $request->session()->get('scan_error'),
                    'member_info' => $request->session()->get('member_info'),
                    'checkin_info' => $request->session()->get('checkin_info'),
                    
                    // Member Card
                    'card_success' => $request->session()->get('card_success'),
                    'card_error' => $request->session()->get('card_error'),
                    
                    // Renewal
                    'renewal_success' => $request->session()->get('renewal_success'),
                    'renewal_error' => $request->session()->get('renewal_error'),
                    'renewal_search_results' => $request->session()->get('renewal_search_results'),
        ];
    }
}
