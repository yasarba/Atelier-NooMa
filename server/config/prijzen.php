<?php

// de prijzen staan in de database en zijn aan te passen in het beheer (App\Services\Prijzen).
// hier staat alleen nog de formula bovenop de onderdelen (0 = uit)
return [
    'formula' => [
        'per_cm_breedte'    => 0,
        'opslag_percentage' => 0, // alleen positief
        'levering'          => 0,
    ],
];
