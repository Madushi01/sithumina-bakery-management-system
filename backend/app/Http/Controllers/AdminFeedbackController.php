<?php

namespace App\Http\Controllers;

use App\Models\Feedback;
use Illuminate\Http\JsonResponse;

class AdminFeedbackController extends Controller
{
    public function index(): JsonResponse
    {
        $feedback = Feedback::latest()->get();

        return response()->json($feedback);
    }
}