<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\InvoiceSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class InvoiceSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->settingsData($this->settings())]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'conditions' => ['nullable', 'string', 'max:5000'],
            'taxes' => ['present', 'array', 'max:10'],
            'taxes.*.label' => ['required', 'string', 'max:60'],
            'taxes.*.rate' => ['required', 'numeric', 'min:0', 'max:100', 'decimal:0,2'],
        ]);

        $settings = $this->settings();
        $settings->update($validated);

        return response()->json(['data' => $this->settingsData($settings->refresh())]);
    }

    public function updateStamp(Request $request): JsonResponse
    {
        $request->validate([
            'stamp' => ['required', 'image', 'mimes:png,jpg,jpeg', 'max:2048'],
        ]);

        $settings = $this->settings();
        $newPath = $request->file('stamp')->storePublicly('invoice-stamps', 'public');

        if ($settings->stamp_path) {
            Storage::disk('public')->delete($settings->stamp_path);
        }

        $settings->update(['stamp_path' => $newPath]);

        return response()->json(['data' => $this->settingsData($settings->refresh())]);
    }

    public function deleteStamp(): JsonResponse
    {
        $settings = $this->settings();

        if ($settings->stamp_path) {
            Storage::disk('public')->delete($settings->stamp_path);
            $settings->update(['stamp_path' => null]);
        }

        return response()->json(['data' => $this->settingsData($settings->refresh())]);
    }

    private function settings(): InvoiceSetting
    {
        return InvoiceSetting::query()->firstOrCreate(
            ['id' => 1],
            [
                'conditions' => 'Délai de livraison : selon disponibilité',
                'taxes' => [['label' => 'TVA', 'rate' => 18]],
            ],
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function settingsData(InvoiceSetting $settings): array
    {
        $stampDataUrl = null;

        if ($settings->stamp_path) {
            $disk = Storage::disk('public');
            $contents = $disk->get($settings->stamp_path);
            $mimeType = $disk->mimeType($settings->stamp_path);

            if (! in_array($mimeType, ['image/png', 'image/jpeg'], true)) {
                throw new \RuntimeException('Le format du tampon enregistré n’est pas pris en charge.');
            }

            $stampDataUrl = 'data:'.$mimeType.';base64,'.base64_encode($contents);
        }

        return [
            'conditions' => $settings->conditions ?? '',
            'taxes' => $settings->taxes ?? [],
            'stamp_data_url' => $stampDataUrl,
        ];
    }
}
