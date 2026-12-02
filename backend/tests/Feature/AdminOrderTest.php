<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_orders_with_customer_and_invoice_items(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $customer = User::factory()->create(['email' => 'client@example.com']);
        $order = $customer->orders()->create([
            'reference' => 'SAS-20261128-ABC123',
            'customer_snapshot' => [
                'name' => 'Client SAY',
                'phone' => '+22670000000',
                'city' => 'Ouagadougou',
                'address' => 'Zone du Bois',
            ],
            'payment_method' => 'orange_money',
            'estimated_total' => 150000,
            'status' => 'pending_review',
        ]);
        $order->items()->create([
            'product_reference' => 'accessory-kit',
            'name' => 'Kit accessoires',
            'quantity' => 2,
            'unit_price' => 75000,
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/admin/orders')
            ->assertOk()
            ->assertJsonPath('data.0.reference', 'SAS-20261128-ABC123')
            ->assertJsonPath('data.0.customer.name', 'Client SAY')
            ->assertJsonPath('data.0.customer.email', 'client@example.com')
            ->assertJsonPath('data.0.items.0.quantity', 2)
            ->assertJsonPath('data.0.items.0.unit_price', 75000);
    }

    public function test_admin_can_update_order_status_but_customers_cannot_list_admin_orders(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $customer = User::factory()->create();
        $order = $customer->orders()->create([
            'reference' => 'SAS-20261128-DEF456',
            'customer_snapshot' => ['name' => 'Client', 'phone' => '+22670000000', 'city' => 'Ouagadougou'],
            'payment_method' => 'card',
            'estimated_total' => 100000,
            'status' => 'pending_review',
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)->patchJson("/api/v1/admin/orders/{$order->id}", [
            'status' => 'confirmed',
        ])->assertOk()->assertJsonPath('data.status', 'confirmed');

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'confirmed']);
        $this->app['auth']->forgetGuards();
        $this->withToken($customer->createToken('customer')->plainTextToken)
            ->getJson('/api/v1/admin/orders')
            ->assertForbidden();
    }

    public function test_admin_order_list_requires_authentication(): void
    {
        $this->getJson('/api/v1/admin/orders')->assertUnauthorized();
    }
}
