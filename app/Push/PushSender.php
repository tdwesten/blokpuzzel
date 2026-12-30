<?php

namespace App\Push;

use App\Models\PushSubscription;

interface PushSender
{
    /**
     * @param  int  $ttl  Seconds the push service may keep the message for a device that is off.
     */
    public function send(PushSubscription $subscription, string $payload, int $ttl): PushResult;
}
