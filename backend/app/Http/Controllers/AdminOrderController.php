<?php
declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminOrderController extends Controller
{
    // Display all orders
    public function index(Request $request)
    {
        $orders = Order::with('items')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('order_number', 'like', "%{$search}%")
                      ->orWhere('customer_name', 'like', "%{$search}%")
                      ->orWhere('customer_phone', 'like', "%{$search}%");
                });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }

    // Display a single order
    public function show($id)
    {
        $order = Order::with([
            'items',
            'cakeCustomizations',
        ])->findOrFail($id);

        return response()->json($order);
    }

    // Update order status
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'Pending',
                    'In Kitchen',
                    'Ready',
                    'Completed',
                    'Cancelled'
                ]),
            ],
        ]);

        $order = Order::findOrFail($id);

        $order->update([
            'status' => $validated['status'],
        ]);

        return response()->json([
            'message' => 'Order status updated successfully.',
            'order' => $order,
        ]);
    }

    // Assign delivery person and synchronize order status
    public function assignDeliveryPerson(Request $request, $id)
    {
        $validated = $request->validate([
            'delivery_person_name' => [
                'required',
                'string',
                'max:255'
            ],

            // Accept exactly 10 numeric digits
            'delivery_person_phone' => [
                'required',
                'string',
                'regex:/^[0-9]{10}$/',
            ],

            'delivery_status' => [
                'required',
                Rule::in([
                    'Assigned',
                    'Picked Up',
                    'On the Way',
                    'Delivered'
                ]),
            ],
        ]);

        $order = Order::findOrFail($id);

        if ($order->order_type !== 'delivery') {
            return response()->json([
                'message' => 'Delivery assignment is only available for home delivery orders.'
            ], 422);
        }

        // Map delivery status to main order status
        $statusMapping = [
            'Assigned' => 'Confirmed',
            'Picked Up' => 'Preparing',
            'On the Way' => 'Preparing',
            'Delivered' => 'Completed',
        ];

        $order->update([
            'delivery_person_name' => $validated['delivery_person_name'],
            'delivery_person_phone' => $validated['delivery_person_phone'],
            'delivery_status' => $validated['delivery_status'],
            'status' => $statusMapping[$validated['delivery_status']],
        ]);

        return response()->json([
            'message' => 'Delivery assignment and order status updated successfully.',
            'order' => $order,
        ]);
    }

    // Dashboard statistics
    public function dashboard()
    {
        return response()->json([
            'total_orders' => Order::count(),

            'pending_orders' => Order::where(
                'status', 'Pending'
            )->count(),

            'in_kitchen_orders' => Order::where(
                'status', 'In Kitchen'
            )->count(),

            'ready_orders' => Order::where(
                'status', 'Ready'
            )->count(),

            'completed_orders' => Order::where(
                'status', 'Completed'
            )->count(),

            'total_revenue' => Order::where(
                'status', 'Completed'
            )->sum('total_amount'),
        ]);
    }
}
