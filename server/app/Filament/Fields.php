<?php

namespace App\Filament;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Fieldset;

// the site has every text in dutch and english
class Fields
{
    public static function text(string $field, string $label, bool $long = false): Fieldset
    {
        $input = fn (string $lang) => ($long ? Textarea::make("$field.$lang")->rows(3)->autosize() : TextInput::make("$field.$lang"))
            ->label(strtoupper($lang))
            ->required();

        return Fieldset::make($label)->columns($long ? 1 : 2)->columnSpanFull()->schema([$input('nl'), $input('en')]);
    }

    // euros on screen, cents in the database
    public static function money(string $field, string $label): TextInput
    {
        return TextInput::make($field)
            ->label($label)
            ->prefix('€')
            ->numeric()
            ->minValue(0)
            ->required()
            ->formatStateUsing(fn (?int $state) => $state === null ? null : $state / 100)
            ->dehydrateStateUsing(fn ($state) => (int) round((float) $state * 100));
    }
}
