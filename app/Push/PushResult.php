<?php

namespace App\Push;

enum PushResult
{
    case Sent;

    /** The push service no longer knows the device. */
    case Gone;

    /** It did not work this time. */
    case Failed;
}
