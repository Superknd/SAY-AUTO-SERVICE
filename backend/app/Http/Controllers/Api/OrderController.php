<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Negotiation;
use App\Models\NegotiationPaymentRequest;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()->orders()->with('items')->latest()->get();

        return response()->json(['data' => $orders->map(fn (Order $order): array => $this->orderData($order))]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'card_number' => ['prohibited'],
            'card_expiry' => ['prohibited'],
            'cvv' => ['prohibited'],
            'pin' => ['prohibited'],
            'otp' => ['prohibited'],
            'customer.name' => ['required', 'string', 'max:100'],
            'customer.phone' => ['required', 'string', 'max:30'],
            'customer.city' => ['required', 'string', 'max:80'],
            'customer.address' => ['nullable', 'string', 'max:180'],
            'payment_method' => ['required', Rule::in(['card', 'moov_money', 'orange_money', 'telecel_money'])],
            'payment_phone' => ['required_if:payment_method,moov_money,orange_money,telecel_money', 'nullable', 'string', 'max:30'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_reference' => ['required', 'string', 'max:100'],
            'items.*.name' => ['required', 'string', 'max:180'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'items.*.unit_price' => ['required', 'integer', 'min:0', 'max:1000000000'],
        ]);

        $estimatedTotal = collect($validated['items'])
            ->sum(fn (array $item): int => $item['quantity'] * $item['unit_price']);

        $order = DB::transaction(function () use ($request, $validated, $estimatedTotal): Order {
            $order = $request->user()->orders()->create([
                'reference' => 'SAS-'.now()->format('Ymd').'-'.Str::upper(Str::random(6)),
                'customer_snapshot' => $validated['customer'],
                'payment_method' => $validated['payment_method'],
                'payment_phone' => $validated['payment_phone'] ?? null,
                'estimated_total' => $estimatedTotal,
                'status' => 'pending_review',
            ]);

            $order->items()->createMany($validated['items']);

            return $order;
        });

        $order->load('items');

        return response()->json(['data' => $this->orderData($order)], JsonResponse::HTTP_CREATED);
    }

    public function storeNegotiatedOrder(
        Request $request,
        Negotiation $negotiation,
        NegotiationPaymentRequest $paymentRequest
    ): JsonResponse {
        $validated = $request->validate([
            'amount' => ['prohibited'],
            'items' => ['prohibited'],
            'card_number' => ['prohibited'],
            'card_expiry' => ['prohibited'],
            'cvv' => ['prohibited'],
            'pin' => ['prohibited'],
            'otp' => ['prohibited'],
            'customer.name' => ['required', 'string', 'max:100'],
            'customer.phone' => ['required', 'string', 'max:30'],
            'customer.city' => ['required', 'string', 'max:80'],
            'customer.address' => ['nullable', 'string', 'max:180'],
            'payment_method' => ['required', Rule::in(['card', 'moov_money', 'orange_money', 'telecel_money'])],
            'payment_phone' => ['required_if:payment_method,moov_money,orange_money,telecel_money', 'nullable', 'string', 'max:30'],
        ]);

        $ownedNegotiation = $request->user()->negotiations()->findOrFail($negotiation->id);

        $order = DB::transaction(function () use ($request, $validated, $ownedNegotiation, $paymentRequest): Order {
            $lockedPaymentRequest = NegotiationPaymentRequest::query()
                ->where('negotiation_id', $ownedNegotiation->id)
                ->whereKey($paymentRequest->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedPaymentRequest->status !== 'pending') {
                abort(JsonResponse::HTTP_CONFLICT, 'Ce bouton de paiement a déjà été utilisé ou n’est plus actif.');
            }

            $order = $request->user()->orders()->create([
                'reference' => 'SAS-'.now()->format('Ymd').'-'.Str::upper(Str::random(6)),
                'customer_snapshot' => $validated['customer'],
                'payment_method' => $validated['payment_method'],
                'payment_phone' => $validated['payment_phone'] ?? null,
                'estimated_total' => $lockedPaymentRequest->amount,
                'status' => 'pending_review',
            ]);

            $order->items()->create([
                'product_reference' => $ownedNegotiation->product_reference,
                'name' => $ownedNegotiation->product_name,
                'quantity' => 1,
                'unit_price' => $lockedPaymentRequest->amount,
            ]);

            $lockedPaymentRequest->update([
                'order_id' => $order->id,
                'status' => 'order_created',
            ]);

            return $order;
        });

        return response()->json([
            'data' => $this->orderData($order->load('items')),
        ], JsonResponse::HTTP_CREATED);
    }

    /**
     * @return array<string, mixed>
     */
    private function orderData(Order $order): array
    {
        return [
            'reference' => $order->reference,
            'created_at' => $order->created_at,
            'status' => $order->status,
            'payment_method' => $order->payment_method,
            'estimated_total' => $order->estimated_total,
            'items' => $order->items->map(fn ($item): array => [
                'product_reference' => $item->product_reference,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
            ])->all(),
        ];
    }
}
