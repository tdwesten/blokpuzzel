import { usePage } from '@inertiajs/react';
import ButtonSheet from '@/components/blokpuzzel/sheets/button-sheet';
import ChoiceSheet from '@/components/blokpuzzel/sheets/choice-sheet';
import FieldSheet from '@/components/blokpuzzel/sheets/field-sheet';
import LanguageSheet from '@/components/blokpuzzel/sheets/language-sheet';
import TraySheet from '@/components/blokpuzzel/sheets/tray-sheet';

const SHEETS = {
    velden: FieldSheet,
    knoppen: ButtonSheet,
    keuzeblokjes: ChoiceSheet,
    bak: TraySheet,
    taalkeuze: LanguageSheet,
};

/** The components in all their states, next to the design. Only there while developing. */
export default function Components() {
    const sheet = usePage().url.split(/[/?]/)[2] as keyof typeof SHEETS;
    const Sheet = SHEETS[sheet];

    return <Sheet />;
}
