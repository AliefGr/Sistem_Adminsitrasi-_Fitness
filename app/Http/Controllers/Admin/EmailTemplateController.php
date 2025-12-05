<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmailTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class EmailTemplateController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        //
          $query = EmailTemplate::query();
        
        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%");
        }
        
        // Filter by type
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }
        
        // Filter by active status
        if ($request->has('is_active')) {
            $query->where('is_active', filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN));
        }
        
        // Ordering
        $orderBy = $request->order_by ?? 'name';
        $orderDir = $request->order_dir ?? 'asc';
        $query->orderBy($orderBy, $orderDir);
        
        // Pagination or all
        if ($request->has('per_page')) {
            $templates = $query->paginate($request->per_page);
        } else {
            $templates = $query->get();
        }
        
        return response()->json([
            'success' => true,
            'data' => $templates,
            'meta' => [
                'total' => $templates->count(),
                'types' => EmailTemplate::select('type')->distinct()->pluck('type'),
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
         $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'subject' => 'required|string|max:500',
            'body' => 'required|string',
            'type' => 'required|in:system,promotional,custom',
            'variables' => 'nullable|array',
            'variables.*' => 'string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Generate slug from name
        $slug = Str::slug($request->name);
        $originalSlug = $slug;
        $counter = 1;
        
        // Ensure unique slug
        while (EmailTemplate::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
        }

        $template = EmailTemplate::create([
            'name' => $request->name,
            'slug' => $slug,
            'subject' => $request->subject,
            'body' => $request->body,
            'type' => $request->type,
            'variables' => $request->variables ?? [],
            'is_active' => $request->boolean('is_active', true),
            'is_system' => false, // Only system templates from seeder
            'created_by' => auth()->id(),
            'updated_by' => auth()->id(),
        ]);

        // Create initial version
        $template->createVersion('Initial version');

        return response()->json([
            'success' => true,
            'message' => 'Email template created successfully',
            'data' => $template
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(EmailTemplate $emailTemplate)
    {
        //
        return response()->json([
            'success' => true,
            'data' => $emailTemplate->load('versions')
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, EmailTemplate $emailTemplate)
    {
        //
         // Prevent editing system templates (except subject/body)
        if ($emailTemplate->is_system) {
            $validator = Validator::make($request->all(), [
                'subject' => 'sometimes|required|string|max:500',
                'body' => 'sometimes|required|string',
                'is_active' => 'sometimes|boolean',
            ]);
        } else {
            $validator = Validator::make($request->all(), [
                'name' => 'sometimes|required|string|max:255',
                'subject' => 'sometimes|required|string|max:500',
                'body' => 'sometimes|required|string',
                'type' => 'sometimes|required|in:system,promotional,custom',
                'variables' => 'nullable|array',
                'variables.*' => 'string',
                'is_active' => 'sometimes|boolean',
            ]);
        }

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Create version before update if subject or body changed
        $createVersion = $request->has('subject') || $request->has('body');
        $changeNote = $request->change_note ?? 'Updated via admin panel';

        $emailTemplate->update([
            'name' => $request->name ?? $emailTemplate->name,
            'subject' => $request->subject ?? $emailTemplate->subject,
            'body' => $request->body ?? $emailTemplate->body,
            'type' => $request->type ?? $emailTemplate->type,
            'variables' => $request->variables ?? $emailTemplate->variables,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $emailTemplate->is_active,
            'updated_by' => auth()->id(),
        ]);

        if ($createVersion) {
            $emailTemplate->createVersion($changeNote);
        }

        return response()->json([
            'success' => true,
            'message' => 'Email template updated successfully',
            'data' => $emailTemplate->fresh()
        ]);
    }

    /**
     * Preview template with sample data
     */
    public function preview(Request $request, EmailTemplate $emailTemplate)
    {
        $sampleData = $request->sample_data ?? [];
        
        // Default sample data based on template variables
        $defaultSampleData = [
            'member_name' => 'Budi Santoso',
            'member_code' => 'FIT2412001',
            'email' => 'budi@example.com',
            'password' => 'randomPassword123',
            'expiry_date' => now()->addDays(30)->format('d F Y'),
            'days_left' => 7,
            'renewal_url' => url('/renew?member=FIT2412001'),
            'login_url' => url('/login'),
            'contact_phone' => '0812-3456-7890',
            'amount' => '200,000',
            'payment_method' => 'Bank Transfer',
            'payment_date' => now()->format('d F Y'),
            'new_expiry_date' => now()->addDays(30)->format('d F Y'),
            'special_offer' => 'Free 1-week extension on your next renewal!',
            'year' => date('Y'),
        ];

        $data = array_merge($defaultSampleData, $sampleData);
        $parsed = $emailTemplate->parseContent($data);

        return response()->json([
            'success' => true,
            'data' => [
                'subject' => $parsed['subject'],
                'body' => $parsed['body'],
                'html' => $parsed['body'], // For direct display
                'variables_used' => array_keys($data),
            ]
        ]);
    }

     public function sendTest(Request $request, EmailTemplate $emailTemplate)
    {
        $validator = Validator::make($request->all(), [
            'test_email' => 'required|email',
            'sample_data' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Prepare sample data
            $sampleData = $request->sample_data ?? [];
            $defaultSampleData = [
                'member_name' => 'Test User',
                'member_code' => 'TEST001',
                'email' => $request->test_email,
                // ... other defaults
            ];
            
            $data = array_merge($defaultSampleData, $sampleData);
            $parsed = $emailTemplate->parseContent($data);

            // Send test email
            Mail::to($request->test_email)->send(new TestTemplateMail(
                $parsed['subject'],
                $parsed['body']
            ));

            return response()->json([
                'success' => true,
                'message' => 'Test email sent successfully',
                'data' => [
                    'to' => $request->test_email,
                    'subject' => $parsed['subject'],
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send test email: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get template variables
     */
    public function variables()
    {
        $variables = [
            'member_name' => 'Nama member',
            'member_code' => 'Kode member (FIT2412001)',
            'email' => 'Email member',
            'password' => 'Password untuk login',
            'expiry_date' => 'Tanggal berakhir membership (format: d F Y)',
            'days_left' => 'Jumlah hari tersisa sebelum expiry',
            'renewal_url' => 'URL untuk renewal membership',
            'login_url' => 'URL untuk login member dashboard',
            'contact_phone' => 'Nomor telepon gym',
            'amount' => 'Jumlah pembayaran (format: 200,000)',
            'payment_method' => 'Metode pembayaran',
            'payment_date' => 'Tanggal pembayaran',
            'new_expiry_date' => 'Tanggal expiry baru setelah renewal',
            'special_offer' => 'Penawaran spesial/promo',
            'year' => 'Tahun sekarang',
        ];

        return response()->json([
            'success' => true,
            'data' => $variables
        ]);
    }

    /**
     * Restore version
     */
    public function restoreVersion(EmailTemplate $emailTemplate, $versionId)
    {
        $version = $emailTemplate->versions()->findOrFail($versionId);
        
        $emailTemplate->update([
            'subject' => $version->subject,
            'body' => $version->body,
            'variables' => $version->variables,
            'updated_by' => auth()->id(),
        ]);

        // Create new version for this restoration
        $emailTemplate->createVersion("Restored from version {$version->version}");

        return response()->json([
            'success' => true,
            'message' => 'Template restored from version',
            'data' => $emailTemplate->fresh()
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(EmailTemplate $emailTemplate)
    {
        //
        // Prevent deleting system templates
        if ($emailTemplate->is_system) {
            return response()->json([
                'success' => false,
                'message' => 'System templates cannot be deleted'
            ], 403);
        }

        $emailTemplate->delete();

        return response()->json([
            'success' => true,
            'message' => 'Email template deleted successfully'
        ]);
    }
}
