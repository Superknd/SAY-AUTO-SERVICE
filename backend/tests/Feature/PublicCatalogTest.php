<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalog_hides_sold_products(): void
    {
        $available = Product::create([
            'name' => 'Disponible',
            'category' => 'Berlines',
            'brand' => 'Toyota',
            'price' => 1000000,
            'description' => 'Description',
            'images' => ['/images/car.webp'],
            'tags' => [],
            'availability' => 'available',
            'featured' => false,
        ]);

        $sold = Product::create([
            'name' => 'Vendu',
            'category' => 'Berlines',
            'brand' => 'Toyota',
            'price' => 1000000,
            'description' => 'Description',
            'images' => ['/images/car.webp'],
            'tags' => [],
            'availability' => 'sold',
            'featured' => false,
        ]);

        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $available->id);

        $this->getJson("/api/v1/products/{$sold->id}")->assertNotFound();
    }
}
