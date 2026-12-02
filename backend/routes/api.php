<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\InvoiceSettingsController;
use App\Http\Controllers\Api\Admin\NegotiationController as AdminNegotiationController;
use App\Http\Controllers\Api\Admin\NewsController as AdminNewsController;
use App\Http\Controllers\Api\Admin\OfferController as AdminOfferController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\NegotiationController;
use App\Http\Controllers\Api\NewsController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    Route::get('/news', [NewsController::class, 'index']);
    Route::get('/news/{news}', [NewsController::class, 'show']);
    Route::get('/offers', [OfferController::class, 'index']);

    Route::middleware('firebase')->group(function (): void {
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::get('/orders', [OrderController::class, 'index']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/negotiations', [NegotiationController::class, 'index']);
        Route::post('/negotiations', [NegotiationController::class, 'store']);
        Route::get('/negotiations/{negotiation}', [NegotiationController::class, 'show']);
        Route::post('/negotiations/{negotiation}/messages', [NegotiationController::class, 'sendMessage']);
        Route::post('/negotiations/{negotiation}/payment-requests/{paymentRequest}/order', [OrderController::class, 'storeNegotiatedOrder']);
    });

    Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/orders', [AdminOrderController::class, 'index']);
        Route::patch('/orders/{order}', [AdminOrderController::class, 'update']);
        Route::get('/negotiations', [AdminNegotiationController::class, 'index']);
        Route::get('/negotiations/{negotiation}', [AdminNegotiationController::class, 'show']);
        Route::post('/negotiations/{negotiation}/messages', [AdminNegotiationController::class, 'sendMessage']);
        Route::post('/negotiations/{negotiation}/payment-requests', [AdminNegotiationController::class, 'createPaymentRequest']);
        Route::post('/negotiations/{negotiation}/payment-requests/{paymentRequest}/confirm', [AdminNegotiationController::class, 'confirmPayment']);
        Route::get('/invoice-settings', [InvoiceSettingsController::class, 'show']);
        Route::put('/invoice-settings', [InvoiceSettingsController::class, 'update']);
        Route::post('/invoice-settings/stamp', [InvoiceSettingsController::class, 'updateStamp']);
        Route::delete('/invoice-settings/stamp', [InvoiceSettingsController::class, 'deleteStamp']);
        Route::apiResource('products', AdminProductController::class);
        Route::apiResource('news', AdminNewsController::class);
        Route::apiResource('offers', AdminOfferController::class);
    });
});
