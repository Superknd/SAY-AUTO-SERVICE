<?php

namespace Tests\Feature;

use App\Models\InvoiceSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminInvoiceSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_first_read_provides_the_existing_eighteen_percent_vat_default(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/admin/invoice-settings')
            ->assertOk()
            ->assertJsonPath('data.taxes.0.label', 'TVA')
            ->assertJsonPath('data.taxes.0.rate', 18);
    }

    public function test_admin_can_save_invoice_conditions_and_tax_rates(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)->putJson('/api/v1/admin/invoice-settings', [
            'conditions' => "Paiement avant livraison\nGarantie selon fabricant",
            'taxes' => [
                ['label' => 'TVA', 'rate' => 18],
                ['label' => 'Taxe de service', 'rate' => 2.5],
            ],
        ])->assertOk()
            ->assertJsonPath('data.conditions', "Paiement avant livraison\nGarantie selon fabricant")
            ->assertJsonPath('data.taxes.0.label', 'TVA')
            ->assertJsonPath('data.taxes.1.rate', 2.5);

        $this->assertDatabaseHas('invoice_settings', [
            'id' => 1,
            'conditions' => "Paiement avant livraison\nGarantie selon fabricant",
        ]);
    }

    public function test_admin_can_add_and_remove_an_optional_invoice_stamp(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['is_admin' => true]);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->post('/api/v1/admin/invoice-settings/stamp', [
                'stamp' => UploadedFile::fake()->image('stamp.png'),
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonStructure(['data' => ['stamp_data_url']])
            ->assertJsonPath('data.stamp_data_url', fn (string $value): bool => str_starts_with($value, 'data:image/png;base64,'));

        $path = InvoiceSetting::query()->findOrFail(1)->stamp_path;
        Storage::disk('public')->assertExists($path);

        $this->withToken($token)->deleteJson('/api/v1/admin/invoice-settings/stamp')
            ->assertOk()
            ->assertJsonPath('data.stamp_data_url', null);

        Storage::disk('public')->assertMissing($path);
    }

    public function test_invoice_settings_require_admin_authentication(): void
    {
        $this->getJson('/api/v1/admin/invoice-settings')->assertUnauthorized();
        $this->putJson('/api/v1/admin/invoice-settings', [
            'conditions' => '',
            'taxes' => [],
        ])->assertUnauthorized();
    }
}
