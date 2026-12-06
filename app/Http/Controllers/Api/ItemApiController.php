<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Item;
use Illuminate\Http\Request;

class ItemApiController extends Controller
{
    // Read: list of items, newest first
    public function index()
    {
        return response()->json(Item::orderBy('id', 'desc')->get());
    }

    // Read: one item
    public function show($id)
    {
        $item = Item::find($id);

        if ($item === null) {
            return response()->json(['message' => 'Item not found.'], 404);
        }

        return response()->json($item);
    }

    // Create: add a new item
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'status' => 'required|in:lost,found,claimed',
        ]);

        $item = Item::create($data);

        return response()->json($item, 201);
    }

    // Update: change the status of an item
    public function update(Request $request, $id)
    {
        $item = Item::find($id);

        if ($item === null) {
            return response()->json(['message' => 'Item not found.'], 404);
        }

        $data = $request->validate([
            'status' => 'required|in:lost,found,claimed',
        ]);

        $item->update($data);

        return response()->json($item);
    }

    // Delete: remove an item
    public function destroy($id)
    {
        $item = Item::find($id);

        if ($item === null) {
            return response()->json(['message' => 'Item not found.'], 404);
        }

        $item->delete();

        return response()->json(['message' => 'Item deleted.']);
    }
}