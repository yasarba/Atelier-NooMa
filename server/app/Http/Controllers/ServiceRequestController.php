<?php

namespace App\Http\Controllers;

use App\Models\ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ServiceRequestController extends Controller
{
    public function maintenance(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'order_number' => ['nullable', 'string', 'max:80'],
            'product' => ['required', 'string', 'max:160'],
            'message' => ['required', 'string', 'max:4000'],
        ]);

        ServiceRequest::create([
            ...$data,
            'type' => 'maintenance',
            'subject' => 'Onderhoudsaanvraag',
        ]);

        return response()->json(['message' => 'Uw onderhoudsaanvraag is ontvangen.'], Response::HTTP_CREATED);
    }

    public function support(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'order_number' => ['nullable', 'string', 'max:80'],
            'subject' => ['required', 'string', 'in:order,product,payment,other'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        ServiceRequest::create([
            ...$data,
            'type' => 'support',
            'product' => null,
        ]);

        return response()->json(['message' => 'Uw bericht is ontvangen.'], Response::HTTP_CREATED);
    }
}
