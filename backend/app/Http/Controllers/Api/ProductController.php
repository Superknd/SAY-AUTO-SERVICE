<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'category' => ['sometimes', 'string'],
            'brand' => ['sometimes', 'string'],
            'featured' => ['sometimes', 'boolean'],
        ]);

        $products = Product::query()
            ->where('availability', '!=', 'sold')
            ->when(isset($filters['category']), fn ($query) => $query->where('category', $filters['category']))
            ->when(isset($filters['brand']), fn ($query) => $query->where('brand', $filters['brand']))
            ->when(isset($filters['featured']), fn ($query) => $query->where('featured', $filters['featured']))
            ->orderByDesc('published_at')
            ->get();

        return response()->json(['data' => $products]);
    }

    public function show(string $product): JsonResponse
    {
        $item = Product::query()
            ->where('availability', '!=', 'sold')
            ->findOrFail($product);

        return response()->json(['data' => $item]);
    }
}
