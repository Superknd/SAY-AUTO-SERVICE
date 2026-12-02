<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'category',
        'brand',
        'model',
        'year',
        'price',
        'currency',
        'description',
        'images',
        'tags',
        'availability',
        'featured',
        'price_negotiable',
        'specifications',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'price' => 'integer',
            'images' => 'array',
            'tags' => 'array',
            'featured' => 'boolean',
            'price_negotiable' => 'boolean',
            'specifications' => 'array',
            'published_at' => 'datetime',
        ];
    }

    public function offers(): HasMany
    {
        return $this->hasMany(ExpressOffer::class);
    }
}
