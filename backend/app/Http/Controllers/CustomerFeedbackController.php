<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerFeedbackController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:5000',
        ]);

        $feedback = Feedback::create($validated);

        return response()->json([
            'message' => 'Thank you! Your feedback has been submitted successfully.',
            'feedback' => $feedback,
        ], 201);
    }
}
