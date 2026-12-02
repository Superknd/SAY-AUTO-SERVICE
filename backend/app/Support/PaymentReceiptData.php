<?php

namespace App\Support;

use App\Models\Order;

final class PaymentReceiptData
{
    /**
     * @return array<string, mixed>
     */
    public static function fromOrder(Order $order): array
    {
        $customer = $order->customer_snapshot;

        return [
            'receipt_reference' => $order->receipt_reference,
            'paid_at' => $order->paid_at,
            'amount' => $order->estimated_total,
            'payment_method' => $order->payment_method,
            'order_reference' => $order->reference,
            'customer_name' => $customer['name'] ?? $order->user->name,
            'customer_email' => $order->user->email,
            'customer_phone' => $customer['phone'] ?? '',
            'customer_city' => $customer['city'] ?? '',
            'items' => $order->items->map(fn ($item): array => [
                'name' => $item->name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
            ])->all(),
        ];
    }
}
