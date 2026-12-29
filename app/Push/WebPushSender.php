<?php

namespace App\Push;

use App\Models\PushSubscription;
use GuzzleHttp\Client;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;
use Psr\Http\Client\ClientInterface;

class WebPushSender implements PushSender
{
    private ?WebPush $webPush = null;

    public function __construct(private readonly ?ClientInterface $client = null) {}

    public function send(PushSubscription $subscription, string $payload, int $ttl): PushResult
    {
        // Checked again here: nothing else may decide where the server sends to.
        if (! PushEndpoint::isAllowed($subscription->endpoint)) {
            return PushResult::Gone;
        }

        $report = $this->webPush()->sendOneNotification(
            new Subscription($subscription->endpoint, $subscription->public_key, $subscription->auth_token, 'aes128gcm'),
            $payload,
            ['TTL' => $ttl],
        );

        return match (true) {
            $report->isSuccess() => PushResult::Sent,
            $report->isSubscriptionExpired() => PushResult::Gone,
            default => PushResult::Failed,
        };
    }

    /**
     * Guzzle does not follow redirects for requests sent this way, so a push service cannot send us elsewhere.
     */
    private function webPush(): WebPush
    {
        return $this->webPush ??= new WebPush(
            ['VAPID' => [
                'subject' => (string) config('blokpuzzel.push.subject'),
                'publicKey' => (string) config('blokpuzzel.push.public_key'),
                'privateKey' => (string) config('blokpuzzel.push.private_key'),
            ]],
            client: $this->client ?? new Client(['timeout' => 10, 'connect_timeout' => 5]),
        );
    }
}
