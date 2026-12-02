<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\FirebaseTokenVerifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomerAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_update_profile_and_create_a_persistent_order(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('valid-test-token')
            ->andReturn([
                'sub' => 'firebase-customer-123',
                'email' => 'customer@example.com',
                'name' => 'Client SAY',
            ]);

        $headers = ['Authorization' => 'Bearer valid-test-token'];

        $this->getJson('/api/v1/profile', $headers)
            ->assertOk()
            ->assertJsonPath('data.email', 'customer@example.com')
            ->assertJsonPath('data.name', 'Client SAY');

        $this->putJson('/api/v1/profile', [
            'name' => 'Aïcha Sawadogo',
            'phone' => '+22670000000',
            'city' => 'Ouagadougou',
            'address' => 'Zone du Bois',
        ], $headers)
            ->assertOk()
            ->assertJsonPath('data.name', 'Aïcha Sawadogo')
            ->assertJsonPath('data.city', 'Ouagadougou');

        $this->postJson('/api/v1/orders', [
            'customer' => [
                'name' => 'Aïcha Sawadogo',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
                'address' => 'Zone du Bois',
            ],
            'payment_method' => 'orange_money',
            'payment_phone' => '+22670000000',
            'items' => [
                ['product_reference' => 'accessory-1', 'name' => 'Caméra de recul', 'quantity' => 2, 'unit_price' => 15000],
                ['product_reference' => 'accessory-2', 'name' => 'Kit carrosserie', 'quantity' => 1, 'unit_price' => 10000],
            ],
        ], $headers)
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending_review')
            ->assertJsonPath('data.estimated_total', 40000)
            ->assertJsonPath('data.payment_method', 'orange_money');

        $user = User::where('firebase_uid', 'firebase-customer-123')->firstOrFail();
        $this->assertDatabaseHas('users', ['id' => $user->id, 'phone' => '+22670000000']);
        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'payment_method' => 'orange_money',
            'estimated_total' => 40000,
            'status' => 'pending_review',
        ]);
        $this->assertDatabaseCount('order_items', 2);

        $this->getJson('/api/v1/orders', $headers)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.estimated_total', 40000)
            ->assertJsonPath('data.0.items.0.product_reference', 'accessory-1');
    }

    public function test_customer_profile_and_orders_require_firebase_authentication(): void
    {
        $this->getJson('/api/v1/profile')->assertUnauthorized();
        $this->getJson('/api/v1/orders')->assertUnauthorized();
        $this->postJson('/api/v1/orders', [])->assertUnauthorized();
    }

    public function test_mobile_money_order_requires_the_payer_phone_number(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('valid-test-token')
            ->andReturn([
                'sub' => 'firebase-customer-456',
                'email' => 'second-customer@example.com',
            ]);

        $this->postJson('/api/v1/orders', [
            'customer' => [
                'name' => 'Client',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
            ],
            'payment_method' => 'moov_money',
            'items' => [
                ['product_reference' => 'accessory-1', 'name' => 'Accessoire', 'quantity' => 1, 'unit_price' => 5000],
            ],
        ], ['Authorization' => 'Bearer valid-test-token'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('payment_phone');
    }

    public function test_order_endpoint_rejects_card_secrets_instead_of_storing_them(): void
    {
        $this->mock(FirebaseTokenVerifier::class)
            ->shouldReceive('verify')
            ->with('valid-test-token')
            ->andReturn([
                'sub' => 'firebase-customer-card',
                'email' => 'card-customer@example.com',
            ]);

        $this->postJson('/api/v1/orders', [
            'customer' => [
                'name' => 'Client',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
            ],
            'payment_method' => 'card',
            'card_number' => '4111111111111111',
            'cvv' => '123',
            'items' => [
                ['product_reference' => 'accessory-1', 'name' => 'Accessoire', 'quantity' => 1, 'unit_price' => 5000],
            ],
        ], ['Authorization' => 'Bearer valid-test-token'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['card_number', 'cvv']);

        $this->assertDatabaseCount('orders', 0);
    }
}
