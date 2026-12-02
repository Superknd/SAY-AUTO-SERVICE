<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Negotiation extends Model
{
    protected $fillable = [
        'user_id',
        'product_reference',
        'product_name',
        'product_price',
        'last_message_at',
    ];

    protected function casts(): array
    {
        return [
            'product_price' => 'integer',
            'last_message_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(NegotiationMessage::class);
    }

    public function paymentRequests(): HasMany
    {
        return $this->hasMany(NegotiationPaymentRequest::class);
    }

    public function lastMessage(): HasOne
    {
        return $this->hasOne(NegotiationMessage::class)->latestOfMany();
    }
}
