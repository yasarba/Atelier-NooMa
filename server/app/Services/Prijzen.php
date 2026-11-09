<?php

namespace App\Services;

use App\Models\Color;
use App\Models\Fabric;
use App\Models\Module;

// the prices from the beheer in the shape PrijsBerekening wants, so the checkout charges what the site shows
class Prijzen
{
    public static function uitDatabase(): array
    {
        $modules = Module::all();
        $ends = $modules->where('kind', 'end');
        $seat = $modules->where('kind', 'seats')->first();
        $euro = fn (?Module $m) => $m ? $m->price_cents / 100 : null;

        return [
            'base_price' => $euro($modules->firstWhere('kind', 'base')),
            'stool_price' => $euro($modules->firstWhere('kind', 'stool')),
            'seats' => $modules->where('kind', 'seats')->mapWithKeys(fn ($m) => [(int) $m->code => $euro($m)])->all(),
            'ends' => $ends->mapWithKeys(fn ($m) => [$m->code => $euro($m)])->all(),
            'ends_naam' => $ends->mapWithKeys(fn ($m) => [$m->code => $m->name['nl'] ?? $m->code])->all(),
            'materials' => Fabric::orderBy('sort_order')->get()->mapWithKeys(fn ($f) => [$f->key => ['naam' => $f->name['nl'] ?? $f->key, 'stof' => $f->fabric['nl'] ?? '', 'factor' => $f->factor]])->all(),
            'colors' => Color::orderBy('sort_order')->get()->mapWithKeys(fn ($c) => [$c->key => $c->name['nl'] ?? $c->key])->all(),
            'maten_cm' => [
                'seat' => $seat ? intdiv((int) $seat->width_cm, max(1, (int) $seat->code)) : 0,
                'arm' => (int) $ends->firstWhere('code', 'arm')?->width_cm,
                'head' => (int) $ends->firstWhere('code', 'head')?->width_cm,
            ],
            'formule' => config('prijzen.formule'),
        ];
    }
}
