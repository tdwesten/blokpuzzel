import { Volume2, VolumeX } from 'lucide-react';
import BlockButton from '@/components/blokpuzzel/block-button';
import { toggleSound, useSoundIsOn } from '@/lib/blokpuzzel/sounds';

export default function SoundButton() {
    const isOn = useSoundIsOn();
    const Icon = isOn ? Volume2 : VolumeX;

    return (
        <BlockButton
            look="quiet"
            size="icon"
            aria-label="Geluid"
            aria-pressed={isOn}
            onClick={toggleSound}
            icon={<Icon className="size-5" />}
        />
    );
}
