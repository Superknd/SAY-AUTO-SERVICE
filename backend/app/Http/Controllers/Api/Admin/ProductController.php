<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    private const CATEGORIES = [
        'Berlines',
        'SUV et 4x4',
        'Pick-up',
        'Véhicules utilitaires',
        'Camions et poids lourds',
        'Motos',
        'Accessoires automobiles',
        'Autres véhicules',
    ];

    private const TAGS = [
        'NOUVEAUTÉ',
        'OFFRE EXPRESS',
        'PROMOTION',
        'DISPONIBLE',
        'SUR COMMANDE',
        'VENDU',
        'EXCLUSIVITÉ',
        'ARRIVAGE',
    ];

    private const AVAILABILITIES = ['available', 'on_order', 'sold', 'reserved'];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Product::query()->orderByDesc('created_at')->paginate(20),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $product = Product::create($request->validate($this->rules()));

        return response()->json(['data' => $product], 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json(['data' => $product]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $product->update($request->validate($this->rules(updating: true)));

        return response()->json(['data' => $product->refresh()]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([], 204);
    }

    private function rules(bool $updating = false): array
    {
        $required = $updating ? 'sometimes' : 'required';

        return [
            'name' => [$required, 'string', 'max:255'],
            'category' => [$required, Rule::in(self::CATEGORIES)],
            'brand' => [$required, 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'between:1900,2100'],
            'price' => [$required, 'integer', 'min:0'],
            'currency' => ['sometimes', 'string', 'size:4', Rule::in(['FCFA'])],
            'description' => [$required, 'string'],
            'images' => [$required, 'array', 'min:1'],
            'images.*' => ['required', 'string', 'max:2048'],
            'tags' => [$required, 'array'],
            'tags.*' => ['string', Rule::in(self::TAGS)],
            'availability' => [$required, Rule::in(self::AVAILABILITIES)],
            'featured' => [$required, 'boolean'],
            'price_negotiable' => ['sometimes', 'boolean'],
            'specifications' => ['nullable', 'array'],
            'specifications.*.label' => ['required_with:specifications', 'string', 'max:255'],
            'specifications.*.value' => ['required_with:specifications', 'string', 'max:1000'],
            'published_at' => ['sometimes', 'nullable', 'date'],
        ];
    }
}
