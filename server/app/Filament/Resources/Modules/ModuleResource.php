<?php

namespace App\Filament\Resources\Modules;

use App\Filament\Fields;
use App\Filament\Resources\Modules\Pages\ManageModules;
use App\Models\Module;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class ModuleResource extends Resource
{
    protected static ?string $model = Module::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSquares2x2;

    protected static string|UnitEnum|null $navigationGroup = 'Assortiment';

    protected static ?int $navigationSort = 3;

    protected static ?string $navigationLabel = 'Onderdelen en prijzen';

    protected static ?string $modelLabel = 'onderdeel';

    protected static ?string $pluralModelLabel = 'onderdelen';

    // the configurator knows these shapes, a new one needs a new drawing and model
    public static function canCreate(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Fields::money('price_cents', 'Prijs')->helperText(
                'Met btw, in de basisstof. Duurdere stoffen rekenen hun factor over de beklede delen.',
            ),
            Fields::text('name', 'Naam'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('kind')
                    ->label('Soort')
                    ->formatStateUsing(fn (string $state) => Module::KINDS[$state] ?? $state),
                TextColumn::make('name.nl')->label('Naam'),
                TextColumn::make('price_cents')->label('Prijs')->money('EUR', divideBy: 100),
                TextColumn::make('width_cm')->label('Breedte')->suffix(' cm')->placeholder('-'),
            ])
            ->defaultSort('sort_order')
            ->paginated(false)
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageModules::route('/')];
    }
}
