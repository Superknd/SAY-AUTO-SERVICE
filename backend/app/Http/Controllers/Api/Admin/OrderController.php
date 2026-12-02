<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(): JsonResponse
    {
        $orders = Order::query()
            ->with(['items', 'user:id,name,email'])
            ->latest()
            ->get();

        return response()->json([
            'data' => $orders->map(fn (Order $order): array => $this->orderData($order)),
        ]);
    }

    public function update(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending_review', 'confirmed', 'in_progress', 'delivered', 'cancelled'])],
        ]);

        $order->update($validated);
        $order->load(['items', 'user:id,name,email']);

        return response()->json(['data' => $this->orderData($order)]);
    }

    /**
     * @return array<string, mixed>
     */
    private function orderData(Order $order): array
    {
        $customer = $order->customer_snapshot;

        return [
            'id' => $order->id,
            'reference' => $order->reference,
            'created_at' => $order->created_at,
            'status' => $order->status,
            'payment_method' => $order->payment_method,
            'estimated_total' => $order->estimated_total,
            'customer' => [
                'name' => $customer['name'] ?? $order->user->name,
                'email' => $order->user->email,
                'phone' => $customer['phone'] ?? '',
                'city' => $customer['city'] ?? '',
                'address' => $customer['address'] ?? '',
            ],
            'items' => $order->items->map(fn ($item): array => [
                'product_reference' => $item->product_reference,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
            ])->all(),
        ];
    }
}
