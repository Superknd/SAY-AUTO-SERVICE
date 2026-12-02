<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class NewsController extends Controller
{
    private const CATEGORIES = [
        'Arrivage',
        'Promotion',
        'Véhicule',
        'Entreprise',
        'Importation',
        'Annonce',
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => NewsItem::query()->orderByDesc('created_at')->paginate(20),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $news = NewsItem::create($request->validate($this->rules()));

        return response()->json(['data' => $news], 201);
    }

    public function show(NewsItem $news): JsonResponse
    {
        return response()->json(['data' => $news]);
    }

    public function update(Request $request, NewsItem $news): JsonResponse
    {
        $news->update($request->validate($this->rules(updating: true)));

        return response()->json(['data' => $news->refresh()]);
    }

    public function destroy(NewsItem $news): JsonResponse
    {
        $news->delete();

        return response()->json([], 204);
    }

    private function rules(bool $updating = false): array
    {
        $required = $updating ? 'sometimes' : 'required';

        return [
            'title' => [$required, 'string', 'max:255'],
            'cover_image' => [$required, 'string', 'max:2048'],
            'description' => [$required, 'string'],
            'content' => ['nullable', 'string'],
            'category' => [$required, Rule::in(self::CATEGORIES)],
            'published_at' => ['sometimes', 'nullable', 'date'],
            'video_url' => ['nullable', 'url', 'max:2048'],
            'video_type' => ['nullable', Rule::in(['youtube', 'facebook', 'tiktok', 'instagram'])],
            'external_link' => ['nullable', 'url', 'max:2048'],
            'is_external' => ['sometimes', 'boolean'],
        ];
    }
}
