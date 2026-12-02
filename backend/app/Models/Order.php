<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'reference',
        'user_id',
        'customer_snapshot',
        'payment_method',
        'payment_phone',
        'estimated_total',
        'status',
        'payment_status',
        'paid_at',
        'receipt_reference',
        'payment_confirmed_by',
    ];

    protected function casts(): array
    {
        return [
            'customer_snapshot' => 'array',
            'estimated_total' => 'integer',
            'paid_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function paymentConfirmer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'payment_confirmed_by');
    }
}
