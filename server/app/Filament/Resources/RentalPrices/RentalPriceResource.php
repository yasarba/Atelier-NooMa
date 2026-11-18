<?php

namespace App\Filament\Resources\RentalPrices;

use App\Filament\Resources\RentalPrices\Pages\ManageRentalPrices;
use App\Models\RentalPrice;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class RentalPriceResource extends Resource
{
    protected static ?string $model = RentalPrice::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalendarDays;

    protected static string|UnitEnum|null $navigationGroup = 'Instellingen';

    protected static ?string $navigationLabel = 'Huurprijzen';

    protected static ?string $modelLabel = 'looptijd';

    protected static ?string $pluralModelLabel = 'looptijden';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->columns(2)
            ->components([
                TextInput::make('months')
                    ->label('Looptijd')
                    ->suffix('maanden')
                    ->integer()
                    ->minValue(1)
                    ->required()
                    ->unique(ignoreRecord: true),
                TextInput::make('share')
                    ->label('Per maand')
                    ->suffix('% van de prijs')
                    ->numeric()
                    ->minValue(0.1)
                    ->maxValue(100)
                    ->required()
                    ->formatStateUsing(fn (?float $state) => $state === null ? null : round($state * 100, 2))
                    ->dehydrateStateUsing(fn ($state) => (float) $state / 100),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('months')->label('Looptijd')->suffix(' maanden'),
                TextColumn::make('share')
                    ->label('Per maand')
                    ->formatStateUsing(
                        fn (float $state) => str_replace('.', ',', (string) round($state * 100, 2)).'% van de prijs',
                    ),
            ])
            ->defaultSort('months')
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageRentalPrices::route('/')];
    }
}
