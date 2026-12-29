<?php

namespace App\Push;

/**
 * The server sends requests to the address a browser gives, so only the known push services are allowed.
 */
class PushEndpoint
{
    public const MAX_LENGTH = 1000;

    /**
     * Matched against the whole address, so there is no room for a port, a user, an IP address
     * or anything another URL parser might read differently.
     */
    private const PATTERN = '~\Ahttps://(?:'
        .'fcm\.googleapis\.com'
        .'|(?:[a-z0-9-]+\.)*push\.services\.mozilla\.com'
        .'|(?:[a-z0-9-]+\.)*push\.apple\.com'
        .'|(?:[a-z0-9-]+\.)*notify\.windows\.com'
        .')/[A-Za-z0-9._\~:/?=&%+,;!$\'()*@-]*\z~';

    public static function isAllowed(string $endpoint): bool
    {
        return strlen($endpoint) <= self::MAX_LENGTH && preg_match(self::PATTERN, $endpoint) === 1;
    }
}
