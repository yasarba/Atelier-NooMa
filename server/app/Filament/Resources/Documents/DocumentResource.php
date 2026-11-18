<?php

namespace App\Filament\Resources\Documents;

use App\Filament\Resources\Documents\Pages\ManageDocuments;
use App\Models\Document;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Storage;

class DocumentResource extends Resource
{
    // 10 mb, filament counts in kb
    private const MAX_UPLOAD_KB = 10240;

    protected static ?string $model = Document::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedFolder;

    protected static ?string $modelLabel = 'bestand';

    protected static ?string $pluralModelLabel = 'bestanden';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            TextInput::make('name')->label('Naam')->required()->maxLength(255),
            FileUpload::make('file_path')
                ->label('Bestand')
                ->disk(Document::DISK)
                ->directory('documents')
                ->visibility('private')
                ->acceptedFileTypes(['application/pdf', 'image/jpeg', 'image/png'])
                ->maxSize(self::MAX_UPLOAD_KB)
                ->storeFileNamesIn('original_name')
                ->helperText('PDF, JPG of PNG, tot 10 MB')
                ->required(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')->label('Naam')->searchable(),
                TextColumn::make('original_name')->label('Bestand')->searchable(),
                TextColumn::make('created_at')->label('Toegevoegd')->date('j M Y'),
            ])
            ->defaultSort('created_at', 'desc')
            ->recordActions([
                Action::make('download')
                    ->label('Download')
                    ->icon(Heroicon::OutlinedArrowDownTray)
                    ->action(function (Document $record) {
                        $disk = Storage::disk(Document::DISK);

                        if (! $disk->exists($record->file_path)) {
                            Notification::make()->title('Bestand niet gevonden')->danger()->send();

                            return null;
                        }

                        return $disk->download($record->file_path, $record->original_name);
                    }),
                EditAction::make(),
                DeleteAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageDocuments::route('/')];
    }
}
