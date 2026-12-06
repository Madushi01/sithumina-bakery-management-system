<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\CakeCustomization;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CakeCustomizationController extends Controller
{
    // Submit a customer cake customization request
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],

            // Accept exactly 10 numeric digits only
            'phone_number' => [
                'required',
                'regex:/^[0-9]{10}$/',
            ],

            'cake_type' => ['required', 'string', 'max:255'],
            'cake_size' => ['required', 'string', 'max:255'],
            'cake_flavour' => ['required', 'string', 'max:255'],

            'required_date' => [
                'required',
                'date',
                'after_or_equal:today',
            ],

            'design_description' => ['required', 'string'],

            'design_image' => [
                'nullable',
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:5120',
            ],
        ]);

        // Upload cake design image if provided
        if ($request->hasFile('design_image')) {
            $validated['design_image'] = $request
                ->file('design_image')
                ->store('cake-designs', 'public');
        }

        $result = DB::transaction(function () use ($validated) {

            // Create an order for the custom cake request
            $order = Order::create([
                'order_number' => 'SB' . now()->format('ymd') . strtoupper(Str::random(5)),
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['phone_number'],
                'order_type' => 'custom_cake',
                'subtotal' => 0,
                'delivery_fee' => 0,
                'total_amount' => 0,
                'payment_method' => 'cash',
                'payment_status' => 'pending',
                'status' => 'Pending',
                'notes' => 'Custom cake request. Final price to be confirmed.',
            ]);

            // Link cake customization to the new order
            $customization = CakeCustomization::create([
                'order_id' => $order->id,
                'customer_name' => $validated['customer_name'],
                'phone_number' => $validated['phone_number'],
                'cake_type' => $validated['cake_type'],
                'cake_size' => $validated['cake_size'],
                'cake_flavour' => $validated['cake_flavour'],
                'required_date' => $validated['required_date'],
                'design_description' => $validated['design_description'],
                'design_image' => $validated['design_image'] ?? null,
            ]);

            return [
                'order' => $order,
                'customization' => $customization,
            ];
        });

        return response()->json([
            'message' => 'Cake customization request submitted successfully.',
            'order' => $result['order'],
            'customization' => $result['customization'],
        ], 201);
    }
}
