<?php

// Prijzen in EURO (incl. btw). Moet gelijk zijn aan src/data/sofa.ts in de webshop.
// Gebruik: config('prijzen.materials') enz.
return [
    'base_price'  => 450,
    'stool_price' => 490,
    'seats' => [2 => 1290, 3 => 1790],
    'ends'  => ['open' => 0, 'arm' => 290, 'head' => 420],
    'ends_naam' => ['arm' => 'Armleuning', 'head' => 'Hoofdsteun'],
    'materials' => [
        'basis'     => ['naam' => 'Basis',     'stof' => 'Katoen',  'factor' => 1],
        'comfort'   => ['naam' => 'Comfort',   'stof' => 'Wolmix',  'factor' => 1.2],
        'luxe'      => ['naam' => 'Luxe',      'stof' => 'Boucle',  'factor' => 1.45],
        'exclusief' => ['naam' => 'Exclusief', 'stof' => 'Velours', 'factor' => 1.8],
    ],
    'colors' => [
        'wijnrood' => 'Wijnrood', 'oudroze' => 'Oudroze', 'koper' => 'Koper',
        'ivoor' => 'Ivoor', 'ink' => 'Ink', 'mosgroen' => 'Mosgroen',
    ],
    'maten_cm' => ['seat' => 89, 'arm' => 18, 'head' => 28],
    // formule (0 = uit): extra's bovenop de onderdelen
    'formule' => [
        'per_cm_breedte'    => 0,
        'opslag_percentage' => 0, // alleen positief
        'levering'          => 0,
    ],
];
