<?php

namespace Tests\Feature;

use App\Models\Negotiation;
use App\Models\User;
use App\Services\FirebaseTokenVerifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NegotiationInboxTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_start_and_continue_a_persistent_negotiation(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('customer-token')
            ->andReturn([
                'sub' => 'firebase-negotiation-customer',
                'email' => 'negotiation@example.com',
                'name' => 'Client SAY',
            ]);
        $headers = ['Authorization' => 'Bearer customer-token'];

        $this->postJson('/api/v1/negotiations', [
            'product_reference' => 'vehicle-001',
            'product_name' => 'Toyota Land Cruiser',
            'product_price' => 28000000,
            'body' => 'Je souhaite discuter du prix.',
            'offer_price' => 26000000,
        ], $headers)
            ->assertCreated()
            ->assertJsonPath('data.product_name', 'Toyota Land Cruiser')
            ->assertJsonPath('data.messages.0.sender_is_admin', false)
            ->assertJsonPath('data.messages.0.offer_price', 26000000);

        $user = User::where('firebase_uid', 'firebase-negotiation-customer')->firstOrFail();
        $negotiation = Negotiation::where('user_id', $user->id)->firstOrFail();

        $this->postJson("/api/v1/negotiations/{$negotiation->id}/messages", [
            'body' => 'Je peux venir la voir demain.',
        ], $headers)
            ->assertCreated()
            ->assertJsonPath('data.sender_name', 'Client SAY');

        $this->getJson('/api/v1/negotiations', $headers)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.last_message.body', 'Je peux venir la voir demain.');

        $this->assertDatabaseCount('negotiation_messages', 2);
    }

    public function test_customer_cannot_read_or_reply_to_another_customers_negotiation(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('customer-token')
            ->andReturn([
                'sub' => 'firebase-negotiation-owner',
                'email' => 'owner@example.com',
            ]);
        $owner = User::factory()->create(['firebase_uid' => 'different-firebase-uid']);
        $negotiation = $owner->negotiations()->create([
            'product_reference' => 'vehicle-001',
            'product_name' => 'Toyota Land Cruiser',
            'product_price' => 28000000,
            'last_message_at' => now(),
        ]);
        $headers = ['Authorization' => 'Bearer customer-token'];

        $this->getJson("/api/v1/negotiations/{$negotiation->id}", $headers)->assertNotFound();
        $this->postJson("/api/v1/negotiations/{$negotiation->id}/messages", [
            'body' => 'Message non autorisé.',
        ], $headers)->assertNotFound();
    }

    public function test_admin_can_reply_and_customers_cannot_use_admin_inbox(): void
    {
        $customer = User::factory()->create(['name' => 'Client SAY']);
        $negotiation = $customer->negotiations()->create([
            'product_reference' => 'accessory-001',
            'product_name' => 'Caméra de recul',
            'product_price' => 25000,
            'last_message_at' => now(),
        ]);
        $negotiation->messages()->create([
            'sender_id' => $customer->id,
            'sender_is_admin' => false,
            'body' => 'Pouvez-vous faire un meilleur prix ?',
        ]);
        $admin = User::factory()->create(['is_admin' => true]);
        $token = $admin->createToken('test-admin')->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/admin/negotiations')
            ->assertOk()
            ->assertJsonPath('data.0.customer.name', 'Client SAY');

        $this->withToken($token)->postJson("/api/v1/admin/negotiations/{$negotiation->id}/messages", [
            'body' => 'Nous pouvons vous proposer ce prix.',
            'offer_price' => 22000,
        ])
            ->assertCreated()
            ->assertJsonPath('data.sender_is_admin', true)
            ->assertJsonPath('data.offer_price', 22000);

        $this->assertDatabaseHas('negotiation_messages', [
            'negotiation_id' => $negotiation->id,
            'sender_id' => $admin->id,
            'sender_is_admin' => true,
            'offer_price' => 22000,
        ]);
    }

    public function test_admin_can_send_payment_button_and_order_uses_the_agreed_amount_once(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('customer-token')
            ->andReturn([
                'sub' => 'firebase-payment-customer',
                'email' => 'payment-customer@example.com',
                'name' => 'Client paiement',
            ]);
        $customer = User::factory()->create([
            'firebase_uid' => 'firebase-payment-customer',
            'name' => 'Client paiement',
        ]);
        $negotiation = $customer->negotiations()->create([
            'product_reference' => 'accessory-payment-001',
            'product_name' => 'Caméra de recul',
            'product_price' => 30000,
            'last_message_at' => now(),
        ]);
        $negotiation->messages()->create([
            'sender_id' => $customer->id,
            'sender_is_admin' => false,
            'body' => 'Nous nous sommes entendus sur le prix.',
        ]);
        $admin = User::factory()->create(['is_admin' => true]);
        $adminToken = $admin->createToken('test-admin')->plainTextToken;

        $paymentRequest = $this->withToken($adminToken)
            ->postJson("/api/v1/admin/negotiations/{$negotiation->id}/payment-requests", [
                'amount' => 24000,
            ])
            ->assertCreated()
            ->assertJsonPath('data.payment_request.amount', 24000)
            ->assertJsonPath('data.payment_request.status', 'pending');

        $paymentRequestId = $paymentRequest->json('data.payment_request.id');
        $orderPayload = [
            'customer' => [
                'name' => 'Client paiement',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
                'address' => '',
            ],
            'payment_method' => 'orange_money',
            'payment_phone' => '+22670000000',
        ];

        $this->withToken('customer-token')
            ->postJson("/api/v1/negotiations/{$negotiation->id}/payment-requests/{$paymentRequestId}/order", $orderPayload)
            ->assertCreated()
            ->assertJsonPath('data.estimated_total', 24000)
            ->assertJsonPath('data.items.0.unit_price', 24000)
            ->assertJsonPath('data.items.0.product_reference', 'accessory-payment-001');

        $this->assertDatabaseHas('negotiation_payment_requests', [
            'id' => $paymentRequestId,
            'amount' => 24000,
            'status' => 'order_created',
        ]);
        $this->assertDatabaseHas('orders', [
            'user_id' => $customer->id,
            'estimated_total' => 24000,
            'payment_method' => 'orange_money',
            'status' => 'pending_review',
        ]);

        $this->withToken('customer-token')
            ->postJson("/api/v1/negotiations/{$negotiation->id}/payment-requests/{$paymentRequestId}/order", $orderPayload)
            ->assertConflict();
    }

    public function test_customer_cannot_use_another_customers_payment_button(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('stranger-token')
            ->andReturn([
                'sub' => 'firebase-payment-stranger',
                'email' => 'stranger@example.com',
            ]);
        $owner = User::factory()->create(['firebase_uid' => 'firebase-payment-owner']);
        $negotiation = $owner->negotiations()->create([
            'product_reference' => 'accessory-payment-002',
            'product_name' => 'Tapis auto',
            'product_price' => 10000,
            'last_message_at' => now(),
        ]);
        $paymentRequest = $negotiation->paymentRequests()->create([
            'amount' => 8000,
            'status' => 'pending',
        ]);

        $this->withToken('stranger-token')
            ->postJson("/api/v1/negotiations/{$negotiation->id}/payment-requests/{$paymentRequest->id}/order", [
                'customer' => [
                    'name' => 'Autre client',
                    'phone' => '+22670000001',
                    'city' => 'Bobo-Dioulasso',
                ],
                'payment_method' => 'card',
            ])
            ->assertNotFound();

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_admin_can_confirm_payment_once_and_customer_receives_the_receipt_data(): void
    {
        $customer = User::factory()->create([
            'firebase_uid' => 'firebase-receipt-customer',
            'name' => 'Client reçu',
        ]);
        $negotiation = $customer->negotiations()->create([
            'product_reference' => 'accessory-receipt-001',
            'product_name' => 'Caméra de recul',
            'product_price' => 30000,
            'last_message_at' => now(),
        ]);
        $order = $customer->orders()->create([
            'reference' => 'SAS-20261129-RCP001',
            'customer_snapshot' => [
                'name' => 'Client reçu',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
            ],
            'payment_method' => 'orange_money',
            'estimated_total' => 24000,
            'status' => 'pending_review',
        ]);
        $order->items()->create([
            'product_reference' => 'accessory-receipt-001',
            'name' => 'Caméra de recul',
            'quantity' => 1,
            'unit_price' => 24000,
        ]);
        $paymentRequest = $negotiation->paymentRequests()->create([
            'order_id' => $order->id,
            'amount' => 24000,
            'status' => 'order_created',
        ]);
        $negotiation->messages()->create([
            'sender_id' => User::factory()->create(['is_admin' => true])->id,
            'sender_is_admin' => true,
            'body' => 'Prix convenu.',
            'payment_request_id' => $paymentRequest->id,
        ]);
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('customer-token')
            ->andReturn([
                'sub' => 'firebase-receipt-customer',
                'email' => $customer->email,
                'name' => 'Client reçu',
            ]);
        $admin = User::factory()->create(['is_admin' => true]);
        $adminToken = $admin->createToken('test-admin')->plainTextToken;

        $this->withToken($adminToken)
            ->postJson("/api/v1/admin/negotiations/{$negotiation->id}/payment-requests/{$paymentRequest->id}/confirm", [
                'confirmed' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.payment_receipt.amount', 24000)
            ->assertJsonPath('data.payment_receipt.payment_method', 'orange_money')
            ->assertJsonPath('data.payment_receipt.customer_name', 'Client reçu')
            ->assertJsonPath('data.payment_receipt.items.0.name', 'Caméra de recul');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'paid',
            'payment_confirmed_by' => $admin->id,
        ]);
        $this->assertDatabaseHas('negotiation_payment_requests', [
            'id' => $paymentRequest->id,
            'status' => 'paid',
        ]);

        $this->withToken($adminToken)
            ->postJson("/api/v1/admin/negotiations/{$negotiation->id}/payment-requests", ['amount' => 24000])
            ->assertConflict();

        $this->withToken('customer-token')
            ->getJson("/api/v1/negotiations/{$negotiation->id}")
            ->assertOk()
            ->assertJsonPath('data.messages.1.payment_receipt.receipt_reference', $order->fresh()->receipt_reference)
            ->assertJsonPath('data.messages.1.payment_receipt.amount', 24000);

        $this->withToken($adminToken)
            ->postJson("/api/v1/admin/negotiations/{$negotiation->id}/payment-requests/{$paymentRequest->id}/confirm", [
                'confirmed' => true,
            ])
            ->assertConflict();

        $this->assertDatabaseCount('negotiation_messages', 2);
    }

    public function test_payment_confirmation_requires_an_admin_and_rejects_cancelled_orders(): void
    {
        $customer = User::factory()->create();
        $negotiation = $customer->negotiations()->create([
            'product_reference' => 'accessory-receipt-002',
            'product_name' => 'Tapis auto',
            'product_price' => 10000,
            'last_message_at' => now(),
        ]);
        $order = $customer->orders()->create([
            'reference' => 'SAS-20261129-RCP002',
            'customer_snapshot' => ['name' => 'Client', 'phone' => '+22670000000', 'city' => 'Ouagadougou'],
            'payment_method' => 'card',
            'estimated_total' => 8000,
            'status' => 'cancelled',
        ]);
        $paymentRequest = $negotiation->paymentRequests()->create([
            'order_id' => $order->id,
            'amount' => 8000,
            'status' => 'order_created',
        ]);
        $customerToken = $customer->createToken('customer')->plainTextToken;
        $admin = User::factory()->create(['is_admin' => true]);
        $adminToken = $admin->createToken('test-admin')->plainTextToken;
        $endpoint = "/api/v1/admin/negotiations/{$negotiation->id}/payment-requests/{$paymentRequest->id}/confirm";

        $this->withToken($customerToken)
            ->postJson($endpoint, ['confirmed' => true])
            ->assertForbidden();

        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)
            ->postJson($endpoint, ['confirmed' => true])
            ->assertConflict();

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'payment_status' => 'unpaid']);
        $this->assertDatabaseCount('negotiation_messages', 0);
    }

    public function test_negotiation_endpoints_require_the_correct_authentication(): void
    {
        $this->getJson('/api/v1/negotiations')->assertUnauthorized();
        $this->getJson('/api/v1/admin/negotiations')->assertUnauthorized();

        $customer = User::factory()->create();
        $this->withToken($customer->createToken('customer')->plainTextToken)
            ->getJson('/api/v1/admin/negotiations')
            ->assertForbidden();
    }
}
