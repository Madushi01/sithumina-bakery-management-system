<?php
namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CustomerOrderController extends Controller
{
    // Create a new customer order
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.price' => ['required', 'numeric', 'min:0'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],

            'deliveryMethod' => ['required', 'in:home_delivery,pickup'],
            'customer.fullName' => ['required', 'string', 'max:255'],
            'customer.phoneNumber' => ['required', 'string', 'max:30'],
            'customer.deliveryAddress' => ['nullable', 'string'],
            'customer.preferredDate' => ['required', 'date'],

            'subtotal' => ['required', 'numeric', 'min:0'],
            'deliveryFee' => ['required', 'numeric', 'min:0'],
            'total' => ['required', 'numeric', 'min:0'],
        ]);

        if (
            $validated['deliveryMethod'] === 'home_delivery' &&
            empty($validated['customer']['deliveryAddress'])
        ) {
            throw ValidationException::withMessages([
                'customer.deliveryAddress' => [
                    'A delivery address is required for home delivery.'
                ],
            ]);
        }

        // If the customer is logged in, link the order to their account.
        // Guest checkout remains available.
        $customer = $request->user('sanctum');

        $order = DB::transaction(function () use ($validated, $customer) {
            do {
                $orderNumber = 'SB' . now()->format('ymd') .
                    strtoupper(Str::random(5));
            } while (Order::where('order_number', $orderNumber)->exists());

            $order = Order::create([
                'user_id' => $customer?->id,
                'customer_name' => $validated['customer']['fullName'],
                'customer_email' => $customer?->email,
                'customer_phone' => $validated['customer']['phoneNumber'],
                'order_number' => $orderNumber,
                'order_type' => $validated['deliveryMethod'] === 'home_delivery'
                    ? 'delivery'
                    : 'pickup',
                'delivery_address' => $validated['deliveryMethod'] === 'home_delivery'
                    ? $validated['customer']['deliveryAddress']
                    : null,
                'pickup_date' => $validated['customer']['preferredDate'],
                'subtotal' => $validated['subtotal'],
                'delivery_fee' => $validated['deliveryFee'],
                'total_amount' => $validated['total'],
                'payment_method' => 'cash',
                'payment_status' => 'pending',
                'status' => 'Pending',
            ]);

            foreach ($validated['items'] as $item) {
                $quantity = (int) $item['quantity'];
                $price = (float) $item['price'];

                $order->items()->create([
                    'product_name' => $item['name'],
                    'quantity' => $quantity,
                    'unit_price' => $price,
                    'subtotal' => $price * $quantity,
                ]);
            }

            return $order;
        });

        return response()->json([
            'message' => 'Order placed successfully.',
            'order' => $order->load('items'),
        ], 201);
    }

    // Get orders belonging to the logged-in customer
    public function myOrders(Request $request)
    {
        $customer = $request->user();

        $orders = Order::with(['items', 'cakeCustomizations'])
            ->where('user_id', $customer->id)
            ->latest()
            ->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }

    // Get order details
    public function show($orderNumber)
    {
        $order = Order::with(['items', 'cakeCustomizations'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return response()->json([
            'order' => $order,
        ]);
    }
}
