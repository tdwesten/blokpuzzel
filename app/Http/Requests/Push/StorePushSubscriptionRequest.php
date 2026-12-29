<?php

namespace App\Http\Requests\Push;

use App\Push\PushEndpoint;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StorePushSubscriptionRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'endpoint' => ['bail', 'required', 'string', 'max:'.PushEndpoint::MAX_LENGTH, function (string $attribute, string $value, Closure $fail): void {
                if (! PushEndpoint::isAllowed($value)) {
                    $fail('Dit adres voor meldingen kennen we niet.');
                }
            }],
            // A point on the P-256 curve and a secret of 16 bytes.
            'keys.p256dh' => ['bail', 'required', 'string', 'max:100', $this->bytes(65)],
            'keys.auth' => ['bail', 'required', 'string', 'max:50', $this->bytes(16)],
        ];
    }

    private function bytes(int $length): Closure
    {
        return function (string $attribute, string $value, Closure $fail) use ($length): void {
            $decoded = base64_decode(strtr($value, '-_', '+/'), true);

            if ($decoded === false || strlen($decoded) !== $length) {
                $fail('De sleutel voor meldingen klopt niet.');
            }
        };
    }
}
