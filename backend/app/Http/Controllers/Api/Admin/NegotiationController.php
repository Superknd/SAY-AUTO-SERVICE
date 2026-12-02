<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Negotiation;
use App\Models\NegotiationMessage;
use App\Models\NegotiationPaymentRequest;
use App\Models\Order;
use App\Support\PaymentReceiptData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class NegotiationController extends Controller
{
    public function index(): JsonResponse
    {
        $negotiations = Negotiation::query()
            ->with([
                'user',
                'lastMessage.paymentRequest.order',
                'lastMessage.paymentReceiptOrder.user',
                'lastMessage.paymentReceiptOrder.items',
            ])
            ->orderByDesc('last_message_at')
            ->limit(200)
            ->get();

        return response()->json([
            'data' => $negotiations->map(fn (Negotiation $negotiation): array => $this->negotiationData($negotiation))->all(),
        ]);
    }

    public function show(Negotiation $negotiation): JsonResponse
    {
        return response()->json([
            'data' => $this->threadData($negotiation->load([
                'user',
                'messages.sender',
                'messages.paymentRequest.order',
                'messages.paymentReceiptOrder.user',
                'messages.paymentReceiptOrder.items',
            ])),
        ]);
    }

    public function sendMessage(Request $request, Negotiation $negotiation): JsonResponse
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
            'offer_price' => ['nullable', 'integer', 'min:1', 'max:1000000000'],
        ]);

        $message = DB::transaction(function () use ($request, $validated, $negotiation): NegotiationMessage {
            $negotiation->update(['last_message_at' => now()]);

            return $negotiation->messages()->create([
                'sender_id' => $request->user()->id,
                'sender_is_admin' => true,
                'body' => $validated['body'],
                'offer_price' => $validated['offer_price'] ?? null,
            ]);
        });

        return response()->json(['data' => $this->messageData($message->load([
            'sender',
            'paymentRequest.order',
            'paymentReceiptOrder.user',
            'paymentReceiptOrder.items',
        ]))], JsonResponse::HTTP_CREATED);
    }

    public function createPaymentRequest(Request $request, Negotiation $negotiation): JsonResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'body' => ['nullable', 'string', 'max:2000'],
        ]);

        $message = DB::transaction(function () use ($request, $validated, $negotiation): NegotiationMessage {
            $lockedNegotiation = Negotiation::query()
                ->whereKey($negotiation->id)
                ->lockForUpdate()
                ->firstOrFail();

            $hasOpenOrder = $lockedNegotiation->paymentRequests()
                ->whereIn('status', ['order_created', 'paid'])
                ->whereHas('order', fn ($query) => $query->where('status', '!=', 'cancelled'))
                ->exists();

            if ($hasOpenOrder) {
                abort(JsonResponse::HTTP_CONFLICT, 'Une commande est déjà enregistrée pour cette négociation.');
            }

            $lockedNegotiation->paymentRequests()
                ->where('status', 'pending')
                ->update(['status' => 'cancelled']);

            $paymentRequest = $lockedNegotiation->paymentRequests()->create([
                'amount' => $validated['amount'],
                'status' => 'pending',
            ]);
            $lockedNegotiation->update(['last_message_at' => now()]);

            return $lockedNegotiation->messages()->create([
                'sender_id' => $request->user()->id,
                'sender_is_admin' => true,
                'body' => $validated['body'] ?? sprintf(
                    'Prix convenu : %s FCFA. Vous pouvez choisir votre moyen de paiement avec le bouton ci-dessous.',
                    number_format($paymentRequest->amount, 0, ',', ' ')
                ),
                'payment_request_id' => $paymentRequest->id,
            ]);
        });

        return response()->json([
            'data' => $this->messageData($message->load([
                'sender',
                'paymentRequest.order',
                'paymentReceiptOrder.user',
                'paymentReceiptOrder.items',
            ])),
        ], JsonResponse::HTTP_CREATED);
    }

    public function confirmPayment(
        Request $request,
        Negotiation $negotiation,
        NegotiationPaymentRequest $paymentRequest
    ): JsonResponse {
        $request->validate([
            'confirmed' => ['required', 'accepted'],
        ]);

        $message = DB::transaction(function () use ($request, $negotiation, $paymentRequest): NegotiationMessage {
            $lockedPaymentRequest = NegotiationPaymentRequest::query()
                ->where('negotiation_id', $negotiation->id)
                ->whereKey($paymentRequest->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedPaymentRequest->status !== 'order_created') {
                abort(JsonResponse::HTTP_CONFLICT, 'Cette demande n’est pas en attente de confirmation de paiement.');
            }

            $order = Order::query()
                ->whereKey($lockedPaymentRequest->order_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($order->status === 'cancelled' || $order->payment_status !== 'unpaid') {
                abort(JsonResponse::HTTP_CONFLICT, 'Cette commande est annulée ou son paiement a déjà été confirmé.');
            }

            $paidAt = now();
            $order->update([
                'payment_status' => 'paid',
                'paid_at' => $paidAt,
                'receipt_reference' => 'SAS-RCP-'.$paidAt->format('Ymd').'-'.Str::upper(Str::random(8)),
                'payment_confirmed_by' => $request->user()->id,
            ]);
            $lockedPaymentRequest->update(['status' => 'paid']);

            $negotiation->update(['last_message_at' => $paidAt]);

            return $negotiation->messages()->create([
                'sender_id' => $request->user()->id,
                'sender_is_admin' => true,
                'body' => 'Paiement confirmé par SAY AUTO SERVICE. Votre reçu de paiement est disponible ci-dessous.',
                'payment_receipt_order_id' => $order->id,
            ]);
        });

        return response()->json([
            'data' => $this->messageData($message->load([
                'sender',
                'paymentReceiptOrder.user',
                'paymentReceiptOrder.items',
            ])),
        ], JsonResponse::HTTP_CREATED);
    }

    /**
     * @return array<string, mixed>
     */
    private function negotiationData(Negotiation $negotiation): array
    {
        return [
            'id' => $negotiation->id,
            'product_reference' => $negotiation->product_reference,
            'product_name' => $negotiation->product_name,
            'product_price' => $negotiation->product_price,
            'last_message_at' => $negotiation->last_message_at,
            'created_at' => $negotiation->created_at,
            'customer' => [
                'name' => $negotiation->user->name,
                'email' => $negotiation->user->email,
                'phone' => $negotiation->user->phone,
                'city' => $negotiation->user->city,
            ],
            'last_message' => $negotiation->lastMessage
                ? $this->messageData($negotiation->lastMessage)
                : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function threadData(Negotiation $negotiation): array
    {
        return [
            ...$this->negotiationData($negotiation),
            'messages' => $negotiation->messages
                ->sortBy('id')
                ->values()
                ->map(fn (NegotiationMessage $message): array => $this->messageData($message))->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function messageData(NegotiationMessage $message): array
    {
        $paymentRequest = $message->paymentRequest;
        $paymentStatus = $paymentRequest?->status;

        if ($paymentStatus === 'order_created' && $paymentRequest->order?->status === 'cancelled') {
            $paymentStatus = 'cancelled';
        }

        return [
            'id' => $message->id,
            'sender_is_admin' => $message->sender_is_admin,
            'sender_name' => $message->sender_is_admin ? 'SAY AUTO SERVICE' : $message->sender->name,
            'body' => $message->body,
            'offer_price' => $message->offer_price,
            'payment_request' => $paymentRequest
                ? [
                    'id' => $paymentRequest->id,
                    'amount' => $paymentRequest->amount,
                    'status' => $paymentStatus,
                    'order_reference' => $paymentRequest->order?->reference,
                ]
                : null,
            'payment_receipt' => $message->paymentReceiptOrder?->payment_status === 'paid'
                ? PaymentReceiptData::fromOrder($message->paymentReceiptOrder)
                : null,
            'created_at' => $message->created_at,
        ];
    }
}
