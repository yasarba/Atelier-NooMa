<?php

namespace App\Filament\Resources\RentalPrices\Pages;

use App\Filament\Resources\RentalPrices\RentalPriceResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageRentalPrices extends ManageRecords
{
    protected static string $resource = RentalPriceResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
