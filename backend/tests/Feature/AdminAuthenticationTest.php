<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_login_and_revoke_their_token(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'correct-password',
            'is_admin' => true,
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $admin->email,
            'password' => 'correct-password',
        ])->assertOk()->assertJsonStructure(['token', 'token_type', 'expires_at', 'user' => ['id', 'email']]);

        $token = $login->json('token');
        $this->withToken($token)->getJson('/api/v1/admin/auth/me')->assertOk();
        $this->withToken($token)->postJson('/api/v1/admin/auth/logout')->assertNoContent();
        $this->assertDatabaseMissing('personal_access_tokens', ['id' => explode('|', $token, 2)[0]]);
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/v1/admin/auth/me')->assertUnauthorized();
    }

    public function test_non_admin_cannot_login_or_manage_products(): void
    {
        $user = User::factory()->create([
            'email' => 'user@example.com',
            'password' => 'correct-password',
            'is_admin' => false,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'correct-password',
        ])->assertUnauthorized();

        $this->postJson('/api/v1/admin/products', [])->assertUnauthorized();
    }

    public function test_admin_seeder_creates_an_admin_with_a_hashed_password(): void
    {
        config([
            'admin.name' => 'Admin SAY',
            'admin.email' => 'admin@example.com',
            'admin.password' => 'strong-password',
        ]);

        $this->seed(AdminUserSeeder::class);

        $admin = User::where('email', 'admin@example.com')->firstOrFail();
        $this->assertTrue($admin->is_admin);
        $this->assertTrue(Hash::check('strong-password', $admin->password));
    }

    public function test_admin_can_create_a_product(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)->postJson('/api/v1/admin/products', [
            'name' => 'Toyota Hilux',
            'category' => 'Pick-up',
            'brand' => 'Toyota',
            'price' => 18500000,
            'description' => 'Description du véhicule.',
            'images' => ['/images/hilux.webp'],
            'tags' => ['DISPONIBLE'],
            'availability' => 'available',
            'featured' => true,
            'price_negotiable' => true,
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Toyota Hilux');

        $this->assertDatabaseHas('products', [
            'name' => 'Toyota Hilux',
            'price_negotiable' => true,
        ]);
    }
}
