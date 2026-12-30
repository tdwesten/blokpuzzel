<?php

namespace App\Push;

use Minishlink\WebPush\VAPID as VapidKeys;
use Throwable;

class Vapid
{
    /**
     * The key browsers subscribe with, or null as long as notifications are not set up completely.
     * Keys of the wrong size count as not set up: nothing is offered and no day is spent on them.
     */
    public static function publicKey(): ?string
    {
        $keys = [
            'subject' => config('blokpuzzel.push.subject'),
            'publicKey' => config('blokpuzzel.push.public_key'),
            'privateKey' => config('blokpuzzel.push.private_key'),
        ];

        if (array_filter($keys, filled(...)) !== $keys) {
            return null;
        }

        try {
            VapidKeys::validate($keys);
        } catch (Throwable) {
            return null;
        }

        return (string) $keys['publicKey'];
    }
}
