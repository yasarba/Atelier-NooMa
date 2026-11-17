<?php

use App\Http\Controllers\Api\SiteController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ServiceRequestController;
use Illuminate\Support\Facades\Route;

Route::get('/site', SiteController::class);

Route::post('/discounts/validate', [PaymentController::class, 'validateDiscount'])->middleware('throttle:10,1');
Route::post('/checkout', [PaymentController::class, 'checkout'])->middleware('throttle:10,1');
Route::post('/mollie/webhook', [PaymentController::class, 'webhook']);
Route::get('/orders/{publicId}', [PaymentController::class, 'status']);

Route::post('/service/maintenance', [ServiceRequestController::class, 'maintenance'])->middleware('throttle:5,1');
Route::post('/service/support', [ServiceRequestController::class, 'support'])->middleware('throttle:5,1');
