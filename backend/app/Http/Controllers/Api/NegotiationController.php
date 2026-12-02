<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Negotiation;
use App\Models\NegotiationMessage;
use App\Support\PaymentReceiptData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NegotiationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $negotiations = $request->user()->negotiations()
            ->with([
                'lastMessage.paymentRequest.order',
                'lastMessage.paymentReceiptOrder.user',
                'lastMessage.paymentReceiptOrder.items',
            ])
            ->orderByDesc('last_message_at')
            ->limit(100)
            ->get();

        return response()->json([
            'data' => $negotiations->map(fn (Negotiation $negotiation): array => $this->negotiationData($negotiation))->all(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_reference' => ['required', 'string', 'max:100'],
            'product_name' => ['required', 'string', 'max:180'],
            'product_price' => ['required', 'integer', 'min:0', 'max:1000000000'],
            'body' => ['required', 'string', 'max:2000'],
            'offer_price' => ['nullable', 'integer', 'min:1', 'max:1000000000'],
        ]);

        $negotiation = DB::transaction(function () use ($request, $validated): Negotiation {
            $negotiation = $request->user()->negotiations()->create([
                'product_reference' => $validated['product_reference'],
                'product_name' => $validated['product_name'],
                'product_price' => $validated['product_price'],
                'last_message_at' => now(),
            ]);

            $negotiation->messages()->create([
                'sender_id' => $request->user()->id,
                'sender_is_admin' => false,
                'body' => $validated['body'],
                'offer_price' => $validated['offer_price'] ?? null,
            ]);

            return $negotiation;
        });

        return response()->json([
            'data' => $this->threadData($negotiation->load([
                'messages.sender',
                'messages.paymentRequest.order',
                'messages.paymentReceiptOrder.user',
                'messages.paymentReceiptOrder.items',
            ])),
        ], JsonResponse::HTTP_CREATED);
    }

    public function show(Request $request, Negotiation $negotiation): JsonResponse
    {
        $ownedNegotiation = $request->user()->negotiations()->findOrFail($negotiation->id);

        return response()->json([
            'data' => $this->threadData($ownedNegotiation->load([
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
        $ownedNegotiation = $request->user()->negotiations()->findOrFail($negotiation->id);

        $message = DB::transaction(function () use ($request, $validated, $ownedNegotiation): NegotiationMessage {
            $ownedNegotiation->update(['last_message_at' => now()]);

            return $ownedNegotiation->messages()->create([
                'sender_id' => $request->user()->id,
                'sender_is_admin' => false,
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
