<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class NewsItem extends Model
{
    use HasUuids;

    protected $table = 'news';

    protected $fillable = [
        'title',
        'cover_image',
        'description',
        'content',
        'category',
        'published_at',
        'video_url',
        'video_type',
        'external_link',
        'is_external',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'is_external' => 'boolean',
        ];
    }
}
