
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AdminOrderController;
use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\CustomerAuthController;
use App\Http\Controllers\AdminFeedbackController;
use App\Http\Controllers\CustomerFeedbackController;
use App\Http\Controllers\CustomerOrderController;
use App\Http\Controllers\CakeCustomizationController;

// Public Customer Product Catalogue
Route::get('/products', function () {
    return \App\Models\Product::where('is_available', true)
        ->latest()
        ->get();
});
// Public Admin Login
Route::post('/admin/login', [AdminAuthController::class, 'login']);

// Public Customer Feedback
Route::post('/feedback', [CustomerFeedbackController::class, 'store']);

// Public Customer Orders (Guest Checkout Supported)
Route::post('/orders', [CustomerOrderController::class, 'store']);
Route::get('/orders/{orderNumber}', [CustomerOrderController::class, 'show']);

// Public Cake Customization Requests
Route::post('/cake-customizations', [
    CakeCustomizationController::class,
    'store'
]);

// Customer Authentication Routes
Route::post('/customer/register', [CustomerAuthController::class, 'register']);
Route::post('/customer/login', [CustomerAuthController::class, 'login']);

// Protected Customer Routes
Route::middleware('auth:sanctum')->prefix('customer')->group(function () {

    // Customer Profile
    Route::get('/me', [CustomerAuthController::class, 'me']);

    // Customer Order History
    Route::get('/my-orders', [CustomerOrderController::class, 'myOrders']);

    // Customer Logout
    Route::post('/logout', [CustomerAuthController::class, 'logout']);
});

// Protected Admin Routes
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {

    // Admin Authentication
    Route::post('/logout', [AdminAuthController::class, 'logout']);

    // Dashboard
    Route::get('/dashboard', [AdminOrderController::class, 'dashboard']);

    // Manage Orders
    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::get('/orders/{id}', [AdminOrderController::class, 'show']);

    // Update Order Status
    Route::patch('/orders/{id}/status', [AdminOrderController::class, 'updateStatus']);

    // Assign Delivery Person
    Route::patch('/orders/{id}/delivery-assignment', [
        AdminOrderController::class,
        'assignDeliveryPerson'
    ]);

    // Manage Products
    Route::get('/products', [AdminProductController::class, 'index']);
    Route::post('/products', [AdminProductController::class, 'store']);
    Route::get('/products/{id}', [AdminProductController::class, 'show']);
    Route::post('/products/{id}', [AdminProductController::class, 'update']);
    Route::delete('/products/{id}', [AdminProductController::class, 'destroy']);

    // Feedback
    Route::get('/feedback', [AdminFeedbackController::class, 'index']);
});
