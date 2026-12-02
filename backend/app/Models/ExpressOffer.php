<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExpressOffer extends Model
{
    use HasUuids;

    protected $fillable = [
        'product_id',
        'original_price',
        'offer_description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'original_price' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
