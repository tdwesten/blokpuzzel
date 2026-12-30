<?php

namespace App\Puzzles;

use Illuminate\Http\Client\RequestException;
use Laravel\Ai\Exceptions\InsufficientCreditsException;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Laravel\Ai\Exceptions\ProviderOverloadedException;
use Laravel\Ai\Exceptions\RateLimitedException;
use Throwable;

/**
 * Tells during a run of several puzzles whether asking the provider for the next one is any use.
 */
class ProviderFailure
{
    /** A slow answer or a busy moment can be chance; this many in a row is not. */
    private const IN_A_ROW = 3;

    private int $inARow = 0;

    public function makesGoingOnPointless(Throwable $exception): bool
    {
        // No credit, too many requests, or a key or model that is refused: the next day fails the same way.
        if ($exception instanceof InsufficientCreditsException
            || $exception instanceof RateLimitedException
            || ($exception instanceof RequestException && in_array($exception->response->status(), [401, 403, 404], true))) {
            return true;
        }

        if ($exception instanceof ProviderConnectionException
            || $exception instanceof ProviderOverloadedException
            || $exception instanceof RequestException) {
            return ++$this->inARow >= self::IN_A_ROW;
        }

        $this->reset();

        return false;
    }

    public function reset(): void
    {
        $this->inARow = 0;
    }
}
