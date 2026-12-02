<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NewsItem;
use Illuminate\Http\JsonResponse;

class NewsController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => NewsItem::query()->orderByDesc('published_at')->get(),
        ]);
    }

    public function show(string $news): JsonResponse
    {
        return response()->json(['data' => NewsItem::findOrFail($news)]);
    }
}
