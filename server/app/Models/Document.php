<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Document extends Model
{
    public const DISK = 'local';

    protected $guarded = [];

    // filament leaves the old file on disk
    protected static function booted(): void
    {
        static::updated(function (Document $document) {
            if ($document->wasChanged('file_path')) {
                Storage::disk(self::DISK)->delete($document->getOriginal('file_path'));
            }
        });

        static::deleted(fn (Document $document) => Storage::disk(self::DISK)->delete($document->file_path));
    }
}
