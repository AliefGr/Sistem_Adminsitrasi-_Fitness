<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmailTemplate extends Model
{
    //
    // use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'subject', 'body', 'variables',
        'type', 'is_active', 'is_system', 'created_by', 'updated_by'
    ];

    protected $casts = [
        'variables' => 'array',
        'is_active' => 'boolean',
        'is_system' => 'boolean',
    ];

    public function versions(): HasMany
    {
        return $this->hasMany(EmailTemplateVersion::class)->orderBy('version', 'desc');
    }
    
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    
    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
    
    public function createVersion(string $changeNote = null): EmailTemplateVersion
    {
        return $this->versions()->create([
            'version' => ($this->versions()->max('version') ?? 0) + 1,
            'subject' => $this->subject,
            'body' => $this->body,
            'variables' => $this->variables,
            'created_by' => auth()->id(),
            'change_note' => $changeNote,
        ]);
    }
    
    public function parseContent(array $data): array
    {
        $subject = $this->subject;
        $body = $this->body;
        
        foreach ($data as $key => $value) {
            $placeholder = '{' . $key . '}';
            $subject = str_replace($placeholder, $value, $subject);
            $body = str_replace($placeholder, $value, $body);
        }
        
        return [
            'subject' => $subject,
            'body' => $body,
        ];
    }
    
    public static function getBySlug(string $slug): ?self
    {
        return static::where('slug', $slug)->where('is_active', true)->first();
    }
}
