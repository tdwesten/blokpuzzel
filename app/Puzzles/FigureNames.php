<?php

namespace App\Puzzles;

/**
 * The names of the figures the app has itself, in the languages besides Dutch.
 */
class FigureNames
{
    /** The languages a puzzle carries next to its Dutch name, in the order of the table. */
    public const LANGUAGES = ['en', 'fr', 'es', 'de'];

    /** By Dutch name: name and name with the article, per language. */
    private const NAMES = [
        'Eend' => [['Duck', 'the duck'], ['Canard', 'le canard'], ['Pato', 'el pato'], ['Ente', 'die Ente']],
        'Auto' => [['Car', 'the car'], ['Voiture', 'la voiture'], ['Coche', 'el coche'], ['Auto', 'das Auto']],
        'Spook' => [['Ghost', 'the ghost'], ['Fantôme', 'le fantôme'], ['Fantasma', 'el fantasma'], ['Gespenst', 'das Gespenst']],
        'Boom' => [['Tree', 'the tree'], ['Arbre', 'l’arbre'], ['Árbol', 'el árbol'], ['Baum', 'der Baum']],
        'Krab' => [['Crab', 'the crab'], ['Crabe', 'le crabe'], ['Cangrejo', 'el cangrejo'], ['Krabbe', 'die Krabbe']],
        'Giraf' => [['Giraffe', 'the giraffe'], ['Girafe', 'la girafe'], ['Jirafa', 'la jirafa'], ['Giraffe', 'die Giraffe']],
        'Ster' => [['Star', 'the star'], ['Étoile', 'l’étoile'], ['Estrella', 'la estrella'], ['Stern', 'der Stern']],
        'Slak' => [['Snail', 'the snail'], ['Escargot', 'l’escargot'], ['Caracol', 'el caracol'], ['Schnecke', 'die Schnecke']],
        'Kroon' => [['Crown', 'the crown'], ['Couronne', 'la couronne'], ['Corona', 'la corona'], ['Krone', 'die Krone']],
        'Hond' => [['Dog', 'the dog'], ['Chien', 'le chien'], ['Perro', 'el perro'], ['Hund', 'der Hund']],
        'Cactus' => [['Cactus', 'the cactus'], ['Cactus', 'le cactus'], ['Cactus', 'el cactus'], ['Kaktus', 'der Kaktus']],
        'Walvis' => [['Whale', 'the whale'], ['Baleine', 'la baleine'], ['Ballena', 'la ballena'], ['Wal', 'der Wal']],
        'Kat' => [['Cat', 'the cat'], ['Chat', 'le chat'], ['Gato', 'el gato'], ['Katze', 'die Katze']],
        'Hart' => [['Heart', 'the heart'], ['Cœur', 'le cœur'], ['Corazón', 'el corazón'], ['Herz', 'das Herz']],
        'Sneeuwpop' => [['Snowman', 'the snowman'], ['Bonhomme de neige', 'le bonhomme de neige'], ['Muñeco de nieve', 'el muñeco de nieve'], ['Schneemann', 'der Schneemann']],
        'Taart' => [['Cake', 'the cake'], ['Gâteau', 'le gâteau'], ['Tarta', 'la tarta'], ['Torte', 'die Torte']],
        'Olifant' => [['Elephant', 'the elephant'], ['Éléphant', 'l’éléphant'], ['Elefante', 'el elefante'], ['Elefant', 'der Elefant']],
        'Muts' => [['Woolly hat', 'the woolly hat'], ['Bonnet', 'le bonnet'], ['Gorro', 'el gorro'], ['Mütze', 'die Mütze']],
        'Vlinder' => [['Butterfly', 'the butterfly'], ['Papillon', 'le papillon'], ['Mariposa', 'la mariposa'], ['Schmetterling', 'der Schmetterling']],
        'Trein' => [['Train', 'the train'], ['Train', 'le train'], ['Tren', 'el tren'], ['Zug', 'der Zug']],
        'Paddenstoel' => [['Mushroom', 'the mushroom'], ['Champignon', 'le champignon'], ['Seta', 'la seta'], ['Pilz', 'der Pilz']],
        'Pinguïn' => [['Penguin', 'the penguin'], ['Pingouin', 'le pingouin'], ['Pingüino', 'el pingüino'], ['Pinguin', 'der Pinguin']],
        'Konijn' => [['Rabbit', 'the rabbit'], ['Lapin', 'le lapin'], ['Conejo', 'el conejo'], ['Kaninchen', 'das Kaninchen']],
        'IJsje' => [['Ice cream', 'the ice cream'], ['Glace', 'la glace'], ['Helado', 'el helado'], ['Eis', 'das Eis']],
        'Uil' => [['Owl', 'the owl'], ['Hibou', 'le hibou'], ['Búho', 'el búho'], ['Eule', 'die Eule']],
        'Schildpad' => [['Turtle', 'the turtle'], ['Tortue', 'la tortue'], ['Tortuga', 'la tortuga'], ['Schildkröte', 'die Schildkröte']],
        'Bloem' => [['Flower', 'the flower'], ['Fleur', 'la fleur'], ['Flor', 'la flor'], ['Blume', 'die Blume']],
        'Tractor' => [['Tractor', 'the tractor'], ['Tracteur', 'le tracteur'], ['Tractor', 'el tractor'], ['Traktor', 'der Traktor']],
    ];

    /**
     * @return list<string>
     */
    public static function figures(): array
    {
        return array_keys(self::NAMES);
    }

    /**
     * @return array<string, array{name: string, full_name: string}> Empty for a figure the app does not have.
     */
    public static function for(string $dutchName): array
    {
        $names = self::NAMES[$dutchName] ?? null;

        return $names === null ? [] : array_combine(
            self::LANGUAGES,
            array_map(fn (array $pair) => ['name' => $pair[0], 'full_name' => $pair[1]], $names),
        );
    }
}
