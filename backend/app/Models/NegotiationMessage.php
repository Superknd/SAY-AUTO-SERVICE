<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NegotiationMessage extends Model
{
    protected $fillable = [
        'sender_id',
        'sender_is_admin',
        'body',
        'offer_price',
        'payment_request_id',
        'payment_receipt_order_id',
    ];

    protected function casts(): array
    {
        return [
            'sender_is_admin' => 'boolean',
            'offer_price' => 'integer',
        ];
    }

    public function negotiation(): BelongsTo
    {
        return $this->belongsTo(Negotiation::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function paymentRequest(): BelongsTo
    {
        return $this->belongsTo(NegotiationPaymentRequest::class);
    }

    public function paymentReceiptOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'payment_receipt_order_id');
    }
}
