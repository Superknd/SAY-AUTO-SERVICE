<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ExpressOffer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OfferController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => ExpressOffer::query()->with('product')->orderByDesc('created_at')->paginate(20),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $offer = ExpressOffer::create($request->validate($this->rules()));

        return response()->json(['data' => $offer->load('product')], 201);
    }

    public function show(ExpressOffer $offer): JsonResponse
    {
        return response()->json(['data' => $offer->load('product')]);
    }

    public function update(Request $request, ExpressOffer $offer): JsonResponse
    {
        $offer->update($request->validate($this->rules(updating: true)));

        return response()->json(['data' => $offer->refresh()->load('product')]);
    }

    public function destroy(ExpressOffer $offer): JsonResponse
    {
        $offer->delete();

        return response()->json([], 204);
    }

    private function rules(bool $updating = false): array
    {
        $required = $updating ? 'sometimes' : 'required';

        return [
            'product_id' => [$required, 'uuid', Rule::exists('products', 'id')],
            'original_price' => ['nullable', 'integer', 'min:0'],
            'offer_description' => [$required, 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
