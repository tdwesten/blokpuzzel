<?php

namespace Tests\Feature\Push;

use App\Models\Family;
use App\Models\Player;
use App\Models\PushSubscription;
use App\Push\PushEndpoint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Minishlink\WebPush\VAPID;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PushSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc:APA91b_x-y';

    public function test_the_public_key_is_shared_only_when_notifications_are_set_up(): void
    {
        $keys = VAPID::createVapidKeys();
        config(['blokpuzzel.push' => ['public_key' => $keys['publicKey'], 'private_key' => null, 'subject' => 'mailto:test@example.com']]);
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('pushPublicKey', null));

        config(['blokpuzzel.push.private_key' => 'too-short']);
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('pushPublicKey', null));

        config(['blokpuzzel.push.private_key' => $keys['privateKey']]);
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('pushPublicKey', $keys['publicKey']));
    }

    public function test_a_guest_subscribes_and_the_subscription_moves_to_whoever_plays(): void
    {
        $this->postJson(route('push.store'), $this->subscription())->assertNoContent();
        $this->assertNull(PushSubscription::query()->sole()->player_id);

        $player = Player::factory()->create();
        $this->withCredentials()->withCookie('blokpuzzel_player', (string) $player->id)
            ->postJson(route('push.store'), $this->subscription())->assertNoContent();

        $this->assertSame($player->id, PushSubscription::query()->sole()->player_id);
    }

    public function test_the_language_is_taken_from_the_browser_at_every_registration(): void
    {
        $this->withHeader('Accept-Language', 'fr-BE')->postJson(route('push.store'), $this->subscription());
        $this->assertSame('fr', PushSubscription::query()->sole()->locale);

        $this->withHeader('Accept-Language', 'de')->postJson(route('push.store'), $this->subscription());
        $this->assertSame('de', PushSubscription::query()->sole()->locale);
    }

    public function test_a_deleted_player_leaves_a_guest_subscription(): void
    {
        $player = Player::factory()->create();
        PushSubscription::query()->create(['endpoint' => self::ENDPOINT, 'public_key' => 'a', 'auth_token' => 'b', 'player_id' => $player->id]);

        $player->delete();

        $this->assertNull(PushSubscription::query()->sole()->player_id);
    }

    public function test_a_player_keeps_the_newest_ten_devices(): void
    {
        $player = Player::factory()->create(['family_id' => Family::factory()]);
        $this->withCredentials()->withCookie('blokpuzzel_player', (string) $player->id);

        for ($device = 1; $device <= 11; $device++) {
            $this->travel(1)->seconds();
            $this->postJson(route('push.store'), $this->subscription(self::ENDPOINT.$device))->assertNoContent();
        }

        $this->assertDatabaseCount('push_subscriptions', 10);
        $this->assertDatabaseMissing('push_subscriptions', ['endpoint' => self::ENDPOINT.'1']);
    }

    public function test_turning_it_off_removes_the_subscription_and_unknown_ones_are_fine(): void
    {
        $this->postJson(route('push.store'), $this->subscription());

        $this->deleteJson(route('push.destroy'), ['endpoint' => self::ENDPOINT])->assertNoContent();
        $this->deleteJson(route('push.destroy'), ['endpoint' => self::ENDPOINT])->assertNoContent();

        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    /**
     * @return array<string, array{string}>
     */
    public static function allowedEndpoints(): array
    {
        return [
            'Google' => [self::ENDPOINT],
            'Mozilla' => ['https://updates.push.services.mozilla.com/wpush/v2/gAAAA'],
            'Apple' => ['https://web.push.apple.com/QGdSe'],
            'Microsoft' => ['https://wns2-am3p.notify.windows.com/w/?token=BQYAAAB%2bx%3d'],
        ];
    }

    #[DataProvider('allowedEndpoints')]
    public function test_the_known_push_services_are_accepted(string $endpoint): void
    {
        $this->postJson(route('push.store'), $this->subscription($endpoint))->assertNoContent();
    }

    /**
     * @return array<string, array{string}>
     */
    public static function refusedEndpoints(): array
    {
        return [
            'no https' => ['http://fcm.googleapis.com/fcm/send/a'],
            'other host' => ['https://example.com/fcm/send/a'],
            'ip address' => ['https://127.0.0.1/a'],
            'ipv6' => ['https://[::1]/a'],
            'port' => ['https://fcm.googleapis.com:8443/a'],
            'user' => ['https://fcm.googleapis.com@example.com/a'],
            'user before the real host' => ['https://user@fcm.googleapis.com/a'],
            'backslash' => ['https://example.com\\@fcm.googleapis.com/a'],
            'fragment trick' => ['https://example.com#.push.apple.com/a'],
            'lookalike' => ['https://fcm.googleapis.com.example.com/a'],
            'lookalike suffix' => ['https://evilpush.apple.com/a'],
            'new line' => ["https://fcm.googleapis.com/a\n"],
            'too long' => ['https://fcm.googleapis.com/'.str_repeat('a', 1000)],
        ];
    }

    #[DataProvider('refusedEndpoints')]
    public function test_other_addresses_are_refused(string $endpoint): void
    {
        // The global trimming would remove the new line before the rule sees it.
        $this->assertFalse(PushEndpoint::isAllowed($endpoint));

        if (trim($endpoint) === $endpoint) {
            $this->postJson(route('push.store'), $this->subscription($endpoint))->assertJsonValidationErrorFor('endpoint');
        }
    }

    public function test_keys_of_the_wrong_size_are_refused(): void
    {
        $this->postJson(route('push.store'), ['endpoint' => self::ENDPOINT, 'keys' => ['p256dh' => 'abc', 'auth' => str_repeat('a', 5000)]])
            ->assertJsonValidationErrors(['keys.p256dh', 'keys.auth']);
        $this->postJson(route('push.store'), ['endpoint' => ['a']])->assertJsonValidationErrors(['endpoint', 'keys.p256dh', 'keys.auth']);
    }

    public function test_the_number_of_requests_is_limited(): void
    {
        for ($request = 0; $request < 30; $request++) {
            $this->postJson(route('push.store'), $this->subscription())->assertNoContent();
        }

        $this->postJson(route('push.store'), $this->subscription())->assertTooManyRequests();
    }

    public function test_subscribing_does_not_use_up_the_limit_for_starting_a_family(): void
    {
        for ($request = 0; $request < 12; $request++) {
            $this->postJson(route('push.store'), $this->subscription())->assertNoContent();
        }

        $this->post(route('family.store'), ['name' => 'Laura', 'family_name' => 'Familie Jensen', 'color' => 'pink'])
            ->assertRedirect(route('family.code'));
    }

    /**
     * @return array<string, mixed>
     */
    private function subscription(string $endpoint = self::ENDPOINT): array
    {
        return [
            'endpoint' => $endpoint,
            'keys' => [
                'p256dh' => rtrim(strtr(base64_encode("\x04".str_repeat('a', 64)), '+/', '-_'), '='),
                'auth' => rtrim(strtr(base64_encode(str_repeat('b', 16)), '+/', '-_'), '='),
            ],
        ];
    }
}
