<?php

namespace App\Filament\Resources\Colors;

use App\Filament\Fields;
use App\Filament\Resources\Colors\Pages\ManageColors;
use App\Models\Color;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\ColorPicker;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ColorColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class ColorResource extends Resource
{
    protected static ?string $model = Color::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPaintBrush;

    protected static string|UnitEnum|null $navigationGroup = 'Assortiment';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = 'kleur';

    protected static ?string $pluralModelLabel = 'kleuren';

    // every colour has its own renders, a new one needs new renders first
    public static function canCreate(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            TextInput::make('key')->label('Sleutel')->disabled()->helperText('De renders hangen hieraan'),
            TextInput::make('slug')->label('In de link')->disabled()->helperText('Dit woord staat in de link naar een bank'),
            ColorPicker::make('hex')->label('Kleur in de tekening')->required(),
            TextInput::make('sort_order')->label('Volgorde')->integer()->default(0),
            Fields::text('name', 'Naam'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ColorColumn::make('hex')->label(''),
                TextColumn::make('name.nl')->label('Naam'),
                TextColumn::make('name.en')->label('Engels'),
            ])
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageColors::route('/')];
    }
}
