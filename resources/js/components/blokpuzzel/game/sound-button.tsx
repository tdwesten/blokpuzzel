import { Volume2, VolumeX } from 'lucide-react';
import BlockButton from '@/components/blokpuzzel/block-button';
import { t } from '@/lib/blokpuzzel/language';
import { toggleSound, useSoundIsOn } from '@/lib/blokpuzzel/sounds';

/** What it looks like, for the state sheet as well. */
export function SoundIcon({ isOn }: { isOn: boolean }) {
    const Icon = isOn ? Volume2 : VolumeX;

    return <Icon className="size-5.5 [&>path:first-child]:fill-current" />;
}

export default function SoundButton() {
    const isOn = useSoundIsOn();

    return (
        <BlockButton
            look="quiet"
            size="round"
            aria-label={t.brand.sound}
            aria-pressed={isOn}
            onClick={toggleSound}
            icon={<SoundIcon isOn={isOn} />}
        />
    );
}
