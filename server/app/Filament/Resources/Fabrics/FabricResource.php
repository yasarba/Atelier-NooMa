<?php

namespace App\Filament\Resources\Fabrics;

use App\Filament\Fields;
use App\Filament\Resources\Fabrics\Pages\ManageFabrics;
use App\Models\Fabric;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class FabricResource extends Resource
{
    protected static ?string $model = Fabric::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSwatch;

    protected static string|UnitEnum|null $navigationGroup = 'Assortiment';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'stof';

    protected static ?string $pluralModelLabel = 'stoffen';

    // the site draws a structure per fabric and has renders per key, a new one needs new renders
    public static function canCreate(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            TextInput::make('key')->label('Sleutel')->disabled()->helperText('De renders hangen hieraan'),
            TextInput::make('slug')->label('In de link')->disabled()->helperText('Dit woord staat in de link naar een bank'),
            TextInput::make('number')->label('Nummer')->required()->maxLength(5),
            TextInput::make('factor')->label('Prijsfactor')->numeric()->minValue(1)->step(0.05)->required()->helperText('Over de beklede delen, niet het onderstel'),
            Fields::text('name', 'Naam'),
            Fields::text('fabric', 'Stof'),
            Select::make('texture')->label('Structuur in de tekening')->options(['weave' => 'Geweven', 'melange' => 'Melange', 'boucle' => 'Bouclé', 'velvet' => 'Velours'])->required(),
            TextInput::make('sort_order')->label('Volgorde')->integer()->default(0),
            Fields::text('care', 'Onderhoud', long: true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('number')->label('Nr'),
                TextColumn::make('name.nl')->label('Naam'),
                TextColumn::make('fabric.nl')->label('Stof'),
                TextColumn::make('factor')->label('Prijsfactor'),
            ])
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageFabrics::route('/')];
    }
}
